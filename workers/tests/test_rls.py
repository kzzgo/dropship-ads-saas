"""Tests RLS con dos usuarios (A y B) contra un Postgres con migraciones 0001–0015 aplicadas.

Se saltan si falta RLS_TEST_DATABASE_URL (variable propia a propósito: nunca DATABASE_URL, para no
ejecutar escrituras de test contra una base real). Preparar la DB (vacía, desechable):
    workers/tests/rls/apply_migrations.sh "$RLS_TEST_DATABASE_URL"
Postgres plano no es Supabase: rls/supabase_stub.sql crea roles anon/authenticated/service_role,
auth.users y auth.uid(). No cubre GoTrue, storage ni roles supabase_*; por eso el job de CI es opcional
y aparte (.github/workflows/rls.yml).

Políticas reales (leídas de las migraciones):
- advertisers (0014+0015): RLS on; policy advertisers_read = SELECT TO authenticated USING (true);
  anon sin SELECT (revoke en 0015); authenticated sin insert/update/delete (revoke en 0014).
  => cualquier authenticated ve TODAS las filas (catálogo compartido), no solo las suyas.
- collections (0005/0010): collections_own FOR ALL USING/WITH CHECK (auth.uid() = user_id).
"""
import os
import uuid

import pytest

URL = os.getenv("RLS_TEST_DATABASE_URL")
pytestmark = pytest.mark.skipif(not URL, reason="requiere RLS_TEST_DATABASE_URL (Postgres con 0001–0015)")

if URL:
    import psycopg
    from psycopg import errors


@pytest.fixture()
def env():
    conn = psycopg.connect(URL, autocommit=True)
    a, b = str(uuid.uuid4()), str(uuid.uuid4())
    tag = uuid.uuid4().hex[:8]
    page = f"rls-{tag}"
    with conn.cursor() as c:
        for u in (a, b):
            c.execute("insert into auth.users (id, email) values (%s, %s)", (u, f"{u}@example.test"))
        c.execute("insert into public.advertisers (platform, page_id, name) values ('meta', %s, 'RLS Test')", (page,))
        c.execute("insert into public.collections (user_id, name) values (%s, %s) returning id", (a, f"col-a-{tag}"))
        col_a = c.fetchone()[0]
        c.execute("insert into public.collections (user_id, name) values (%s, %s) returning id", (b, f"col-b-{tag}"))
        col_b = c.fetchone()[0]
    try:
        yield conn, {"a": a, "b": b, "page": page, "col_a": col_a, "col_b": col_b, "tag": tag}
    finally:
        with conn.cursor() as c:
            c.execute("delete from public.advertisers where page_id = %s", (page,))
            c.execute("delete from auth.users where id in (%s, %s)", (a, b))  # cascada a profiles/collections
        conn.close()


class As:
    """Ejecuta SQL como rol (anon/authenticated) con sub=uid dentro de una transacción que se revierte."""

    def __init__(self, conn, role, uid=None):
        self.conn, self.role, self.uid = conn, role, uid

    def __enter__(self):
        self.conn.autocommit = False
        self.cur = self.conn.cursor()
        self.cur.execute(f"set local role {self.role}")
        if self.uid:
            self.cur.execute("select set_config('request.jwt.claim.sub', %s, true)", (self.uid,))
        return self.cur

    def __exit__(self, *exc):
        self.conn.rollback()
        self.conn.autocommit = True
        return False


def test_advertisers_anon_cannot_select(env):
    conn, d = env
    with As(conn, "anon") as cur:
        with pytest.raises(errors.InsufficientPrivilege):
            cur.execute("select * from public.advertisers")


@pytest.mark.parametrize("who", ["a", "b"])
def test_advertisers_authenticated_reads_all(env, who):
    conn, d = env
    with As(conn, "authenticated", d[who]) as cur:
        cur.execute("select count(*) from public.advertisers where page_id = %s", (d["page"],))
        assert cur.fetchone()[0] == 1


@pytest.mark.parametrize("sql", [
    "insert into public.advertisers (platform, page_id) values ('meta', 'x-{tag}')",
    "update public.advertisers set name = 'hack' where page_id = '{page}'",
    "delete from public.advertisers where page_id = '{page}'",
])
def test_advertisers_authenticated_cannot_write(env, sql):
    conn, d = env
    with As(conn, "authenticated", d["a"]) as cur:
        with pytest.raises(errors.InsufficientPrivilege):
            cur.execute(sql.format(**d))


def test_collections_user_sees_only_own(env):
    conn, d = env
    with As(conn, "authenticated", d["a"]) as cur:
        cur.execute("select id from public.collections where name like %s", (f"%{d['tag']}",))
        assert [r[0] for r in cur.fetchall()] == [d["col_a"]]
    with As(conn, "authenticated", d["b"]) as cur:
        cur.execute("select id from public.collections where name like %s", (f"%{d['tag']}",))
        assert [r[0] for r in cur.fetchall()] == [d["col_b"]]


def test_collections_cannot_update_or_delete_others(env):
    conn, d = env
    with As(conn, "authenticated", d["a"]) as cur:
        cur.execute("update public.collections set name = 'hacked' where id = %s", (d["col_b"],))
        assert cur.rowcount == 0
        cur.execute("delete from public.collections where id = %s", (d["col_b"],))
        assert cur.rowcount == 0
        # Tampoco puede "robar" la suya cambiando el dueño a B (WITH CHECK).
        with pytest.raises(errors.InsufficientPrivilege):
            cur.execute("update public.collections set user_id = %s where id = %s", (d["b"], d["col_a"]))
    with conn.cursor() as c:
        c.execute("select name, user_id from public.collections where id = %s", (d["col_b"],))
        assert c.fetchone() == (f"col-b-{d['tag']}", uuid.UUID(d["b"]))


def test_collections_cannot_insert_for_others(env):
    conn, d = env
    with As(conn, "authenticated", d["a"]) as cur:
        with pytest.raises(errors.InsufficientPrivilege):
            cur.execute("insert into public.collections (user_id, name) values (%s, 'intruso')", (d["b"],))


def test_collections_anon_sees_nothing(env):
    conn, d = env
    with As(conn, "anon") as cur:
        try:
            cur.execute("select count(*) from public.collections")
            assert cur.fetchone()[0] == 0
        except errors.InsufficientPrivilege:
            pass  # también válido: sin privilegio

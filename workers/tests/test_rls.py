"""Tests RLS con dos usuarios (A y B) contra un Postgres con TODAS las migraciones aplicadas (incl. 0016).

Se saltan si falta RLS_TEST_DATABASE_URL (variable propia a propósito: nunca DATABASE_URL, para no
ejecutar escrituras de test contra una base real), SALVO con RLS_REQUIRED=1 (CI): entonces FALLAN. Preparar la DB (vacía, desechable):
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
REQUIRED = os.getenv("RLS_REQUIRED") == "1"
pytestmark = pytest.mark.skipif(
    not URL and not REQUIRED, reason="requiere RLS_TEST_DATABASE_URL (Postgres con todas las migraciones)"
)


def test_database_url_present_when_required():
    assert URL or not REQUIRED, "RLS_REQUIRED=1 pero falta RLS_TEST_DATABASE_URL"


if URL:
    import psycopg
    from psycopg import errors


@pytest.fixture()
def env():
    if not URL:
        pytest.fail("RLS_REQUIRED=1 pero falta RLS_TEST_DATABASE_URL")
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


def test_authenticated_without_sub_sees_nothing(env):
    """Rol authenticated sin claim sub: auth.uid() es NULL → ninguna fila propia, ningún insert."""
    conn, d = env
    with As(conn, "authenticated") as cur:
        cur.execute("select count(*) from public.collections")
        assert cur.fetchone()[0] == 0
        cur.execute("select count(*) from public.saved_ads")
        assert cur.fetchone()[0] == 0
    with As(conn, "authenticated") as cur:
        with pytest.raises(errors.InsufficientPrivilege):
            cur.execute("insert into public.collections (user_id, name) values (%s, 'x')", (d["a"],))


@pytest.fixture()
def saved(env):
    """Un anuncio y un saved_ad de A dentro de la colección de A."""
    conn, d = env
    with conn.cursor() as c:
        c.execute(
            "insert into public.ads (platform, ad_archive_id, page_id) values ('meta', %s, 'rls') returning id",
            (f"rls-{d['tag']}",),
        )
        ad = c.fetchone()[0]
        c.execute(
            "insert into public.saved_ads (user_id, ad_id, collection_id) values (%s, %s, %s) returning id",
            (d["a"], ad, d["col_a"]),
        )
        sid = c.fetchone()[0]
    try:
        yield conn, {**d, "ad": ad, "saved": sid}
    finally:
        with conn.cursor() as c:
            c.execute("delete from public.ads where id = %s", (ad,))


def test_saved_ads_user_sees_only_own(saved):
    conn, d = saved
    with As(conn, "authenticated", d["a"]) as cur:
        cur.execute("select id from public.saved_ads where id = %s", (d["saved"],))
        assert len(cur.fetchall()) == 1
    with As(conn, "authenticated", d["b"]) as cur:
        cur.execute("select id from public.saved_ads where id = %s", (d["saved"],))
        assert cur.fetchall() == []
        cur.execute("update public.saved_ads set note = 'x' where id = %s", (d["saved"],))
        assert cur.rowcount == 0
        cur.execute("delete from public.saved_ads where id = %s", (d["saved"],))
        assert cur.rowcount == 0
        with pytest.raises(errors.InsufficientPrivilege):
            cur.execute("insert into public.saved_ads (user_id, ad_id) values (%s, %s)", (d["a"], d["ad"]))


def test_saved_ads_collection_membership_is_per_user(saved):
    """Equivalente a collection_items (no existe tabla aparte): saved_ads.collection_id enlaza anuncio↔colección."""
    conn, d = saved
    with As(conn, "authenticated", d["a"]) as cur:
        cur.execute("select count(*) from public.saved_ads where collection_id = %s", (d["col_a"],))
        assert cur.fetchone()[0] == 1
    with As(conn, "authenticated", d["b"]) as cur:
        cur.execute("select count(*) from public.saved_ads where collection_id = %s", (d["col_a"],))
        assert cur.fetchone()[0] == 0
    with As(conn, "anon") as cur:
        try:
            cur.execute("select count(*) from public.saved_ads")
            assert cur.fetchone()[0] == 0
        except errors.InsufficientPrivilege:
            pass


@pytest.mark.parametrize("table", ["collections", "saved_ads", "advertisers", "profiles"])
@pytest.mark.parametrize("role", ["authenticated", "anon"])
def test_truncate_denied(env, table, role):
    conn, d = env
    with As(conn, role, d["a"] if role == "authenticated" else None) as cur:
        with pytest.raises(errors.InsufficientPrivilege):
            cur.execute(f"truncate public.{table}")


def test_no_public_table_grants_truncate_to_api_roles(env):
    conn, _ = env
    with conn.cursor() as c:
        c.execute(
            """select table_name, grantee from information_schema.role_table_grants
               where table_schema = 'public' and privilege_type = 'TRUNCATE'
                 and grantee in ('anon', 'authenticated')"""
        )
        assert c.fetchall() == []


# ---- 0018 profiles column grants ----
PROFILE_UPDATE_COLS = {
    "username", "display_name", "bio", "website", "store_url", "socials", "avatar_path", "onboarded_at",
}
CATALOG_TABLES = ["ads", "ad_snapshots", "ad_scores", "plan_limits", "usage_counters"]
SYSTEM_TABLES = ["jobs", "proxies", "scrape_jobs", "stripe_events"]


def _denied(conn, role, uid, sql, params=()):
    with As(conn, role, uid) as cur:
        with pytest.raises(errors.InsufficientPrivilege):
            cur.execute(sql, params)


@pytest.mark.parametrize(
    "col,val",
    [("plan", "'pro'"), ("email", "'x@example.test'"), ("id", "gen_random_uuid()"), ("created_at", "now()")],
)
def test_profiles_owner_cannot_update_protected_columns(env, col, val):
    conn, d = env
    _denied(conn, "authenticated", d["a"], f"update public.profiles set {col} = {val} where id = %s", (d["a"],))


def test_profiles_owner_can_update_allowed_columns(env):
    conn, d = env
    with As(conn, "authenticated", d["a"]) as cur:
        cur.execute("update public.profiles set display_name = 'Nuevo' where id = %s", (d["a"],))
        assert cur.rowcount == 1
        cur.execute("update public.profiles set bio = 'bio test' where id = %s", (d["a"],))
        assert cur.rowcount == 1
        cur.execute("update public.profiles set onboarded_at = now() where id = %s", (d["a"],))
        assert cur.rowcount == 1
        cur.execute("select display_name, bio, onboarded_at is not null from public.profiles where id = %s", (d["a"],))
        assert cur.fetchone() == ("Nuevo", "bio test", True)
    # As() hace rollback: la fila persistida no cambió
    with conn.cursor() as c:
        c.execute("select display_name, bio from public.profiles where id = %s", (d["a"],))
        assert c.fetchone() != ("Nuevo", "bio test")


def test_profiles_owner_update_persists_when_committed(env):
    conn, d = env
    with conn.cursor() as c:  # autocommit: el rol se restablece al final
        c.execute("set role authenticated")
        c.execute("select set_config('request.jwt.claim.sub', %s, false)", (d["a"],))
        try:
            c.execute("update public.profiles set bio = 'persistida' where id = %s", (d["a"],))
            assert c.rowcount == 1
        finally:
            c.execute("reset role")
            c.execute("select set_config('request.jwt.claim.sub', '', false)")
        c.execute("select bio from public.profiles where id = %s", (d["a"],))
        assert c.fetchone()[0] == "persistida"


def test_profiles_update_columns_are_exactly_the_eight(env):
    conn, _ = env
    with conn.cursor() as c:
        c.execute(
            """select column_name from information_schema.column_privileges
               where table_schema = 'public' and table_name = 'profiles'
                 and grantee = 'authenticated' and privilege_type = 'UPDATE'"""
        )
        assert {r[0] for r in c.fetchall()} == PROFILE_UPDATE_COLS


def test_profiles_no_insert_delete_and_anon_nothing(env):
    conn, d = env
    _denied(conn, "authenticated", d["a"], "delete from public.profiles where id = %s", (d["a"],))
    _denied(conn, "authenticated", d["a"], "insert into public.profiles (id) values (gen_random_uuid())")
    _denied(conn, "anon", None, "update public.profiles set bio = 'x'")


@pytest.mark.parametrize("table", CATALOG_TABLES + ["ads_search"] + SYSTEM_TABLES)
def test_catalog_and_system_have_no_write_privileges_for_api_roles(env, table):
    conn, _ = env
    with conn.cursor() as c:
        c.execute(
            """select grantee, privilege_type from information_schema.role_table_grants
               where table_schema = 'public' and table_name = %s and grantee in ('anon', 'authenticated')
                 and privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')""",
            (table,),
        )
        assert c.fetchall() == []


@pytest.mark.parametrize("table", SYSTEM_TABLES)
@pytest.mark.parametrize("role", ["anon", "authenticated"])
def test_system_tables_not_readable_by_api_roles(env, table, role):
    conn, d = env
    _denied(conn, role, d["a"] if role == "authenticated" else None, f"select 1 from public.{table} limit 1")


@pytest.mark.parametrize("table", CATALOG_TABLES)
def test_catalog_writes_denied(env, table):
    conn, d = env
    _denied(conn, "authenticated", d["a"], f"delete from public.{table}")
    _denied(conn, "anon", None, f"delete from public.{table}")


def test_new_table_does_not_inherit_write_for_api_roles(env):
    conn, _ = env
    with conn.cursor() as c:
        c.execute("drop table if exists public._rls_0018_priv_probe")
        c.execute("create table public._rls_0018_priv_probe (id int)")
        try:
            c.execute(
                """select grantee, privilege_type from information_schema.role_table_grants
                   where table_schema = 'public' and table_name = '_rls_0018_priv_probe'
                     and grantee in ('anon', 'authenticated')
                     and privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')"""
            )
            assert c.fetchall() == []
        finally:
            c.execute("drop table if exists public._rls_0018_priv_probe")


# ---- 0018: service_role conserva acceso; anon sin SELECT en tablas privadas ----
ANON_NO_SELECT = ["profiles", "ads", "ad_snapshots", "ad_scores", "ads_search", "usage_counters"]


def test_service_role_can_update_profiles_plan(env):
    conn, d = env
    with As(conn, "service_role") as cur:
        cur.execute("update public.profiles set plan = 'pro' where id = %s", (d["a"],))
        assert cur.rowcount == 1
        cur.execute("select plan from public.profiles where id = %s", (d["a"],))
        assert cur.fetchone()[0] == "pro"
    # As() hace rollback: la fila queda como estaba
    with conn.cursor() as c:
        c.execute("select plan from public.profiles where id = %s", (d["a"],))
        assert c.fetchone()[0] != "pro"


def test_service_role_can_access_jobs(env):
    conn, _ = env
    with As(conn, "service_role") as cur:
        cur.execute("select count(*) from public.jobs")
        assert cur.fetchone()[0] >= 0
        cur.execute("insert into public.jobs (kind) values ('rls_0018_probe')")
        assert cur.rowcount == 1
        cur.execute("update public.jobs set status = 'running' where kind = 'rls_0018_probe'")
        assert cur.rowcount == 1


@pytest.mark.parametrize("table", ANON_NO_SELECT)
def test_anon_has_no_select_grant(env, table):
    conn, _ = env
    with conn.cursor() as c:
        c.execute(
            """select 1 from information_schema.role_table_grants
               where table_schema = 'public' and table_name = %s
                 and grantee = 'anon' and privilege_type = 'SELECT'""",
            (table,),
        )
        assert c.fetchall() == []
        c.execute(
            """select 1 from information_schema.column_privileges
               where table_schema = 'public' and table_name = %s
                 and grantee = 'anon' and privilege_type = 'SELECT'""",
            (table,),
        )
        assert c.fetchall() == []


@pytest.mark.parametrize("table", ANON_NO_SELECT)
def test_anon_select_denied(env, table):
    conn, _ = env
    _denied(conn, "anon", None, f"select 1 from public.{table} limit 1")


def test_plan_limits_still_public_for_anon(env):
    conn, _ = env
    with As(conn, "anon") as cur:
        cur.execute("select count(*) from public.plan_limits")

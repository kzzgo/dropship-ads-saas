"""Tests RLS con dos usuarios (A y B) contra un Postgres con TODAS las migraciones aplicadas (incl. 0017).

Se saltan si falta RLS_TEST_DATABASE_URL (variable propia a propósito: nunca DATABASE_URL, para no
ejecutar escrituras de test contra una base real), SALVO con RLS_REQUIRED=1 (CI): entonces FALLAN. Preparar la DB (vacía, desechable):
    workers/tests/rls/apply_migrations.sh "$RLS_TEST_DATABASE_URL"
Postgres plano no es Supabase: rls/supabase_stub.sql crea roles anon/authenticated/service_role,
auth.users, auth.uid() y un storage mínimo (buckets/objects con RLS/foldername). No cubre GoTrue, el
servicio Storage real ni roles supabase_*; storage.objects no tiene GRANTs de tabla en el stub, así que
solo se comprueba que 0017 crea el bucket privado y sus policies (catálogo), no el acceso a objetos.
El job de CI es aparte (.github/workflows/rls.yml).

Políticas reales (leídas de las migraciones):
- advertisers (0014+0015): RLS on; policy advertisers_read = SELECT TO authenticated USING (true);
  anon sin SELECT (revoke en 0015); authenticated sin insert/update/delete (revoke en 0014).
  => cualquier authenticated ve TODAS las filas (catálogo compartido), no solo las suyas.
- collections (0005/0010): collections_own FOR ALL USING/WITH CHECK (auth.uid() = user_id).
- generations (0017): authenticated solo SELECT own; INSERT/UPDATE/DELETE solo service_role.
- shopify_stores (0004+0017): authenticated solo SELECT por columnas (sin access_token_*); writes service_role.
- user_api_keys (0017): sin ningún privilegio para anon/authenticated.
- subscriptions (0001/0010+0017): SELECT own; sin writes para anon/authenticated.
- profiles (0001/0011): SELECT/UPDATE own (WITH CHECK id = auth.uid()).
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


@pytest.mark.parametrize("table", ["collections", "saved_ads", "advertisers", "profiles", "generations", "shopify_stores", "user_api_keys", "subscriptions"])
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


# ---------------------------------------------------------------------------
# Tablas sensibles (0017): generations, shopify_stores, user_api_keys, subscriptions, profiles
# ---------------------------------------------------------------------------
@pytest.fixture()
def sens(env):
    """Filas de A y B (insertadas como superuser, bypass RLS) en las tablas sensibles."""
    conn, d = env
    tag = d["tag"]
    ids = {}
    with conn.cursor() as c:
        for k in ("a", "b"):
            c.execute(
                """insert into public.generations (user_id, kind, model, status, input)
                   values (%s, 'static', 'm', 'waiting', '{}') returning id""",
                (d[k],),
            )
            ids[f"gen_{k}"] = c.fetchone()[0]
            c.execute(
                """insert into public.shopify_stores
                     (user_id, shop_domain, access_token_ciphertext, access_token_iv, scopes)
                   values (%s, %s, %s, %s, 'read_orders') returning id""",
                (d[k], f"rls-{k}-{tag}.myshopify.com", b"cipher-test", b"iv-test-12345"),
            )
            ids[f"shop_{k}"] = c.fetchone()[0]
            c.execute(
                """insert into public.user_api_keys (user_id, provider, ciphertext, iv, last4)
                   values (%s, 'kie', %s, %s, 'abcd') returning id""",
                (d[k], b"cipher-test", b"iv-test-12345"),
            )
            ids[f"key_{k}"] = c.fetchone()[0]
            c.execute(
                "insert into public.subscriptions (user_id, plan, status) values (%s, 'free', 'active') returning id",
                (d[k],),
            )
            ids[f"sub_{k}"] = c.fetchone()[0]
    try:
        yield conn, {**d, **ids}
    finally:
        with conn.cursor() as c:  # lo demás cascadea al borrar auth.users en el fixture `env`
            c.execute("delete from public.shopify_stores where user_id in (%s, %s)", (d["a"], d["b"]))


def _denied(conn, role, uid, sql, params=()):
    with As(conn, role, uid) as cur:
        with pytest.raises(errors.InsufficientPrivilege):
            cur.execute(sql, params)


def _rows(conn, role, uid, sql, params=()):
    with As(conn, role, uid) as cur:
        cur.execute(sql, params)
        return cur.fetchall()


# ---- generations ----
def test_generations_owner_reads_own_b_does_not(sens):
    conn, d = sens
    assert len(_rows(conn, "authenticated", d["a"], "select id from public.generations where id = %s", (d["gen_a"],))) == 1
    assert _rows(conn, "authenticated", d["b"], "select id from public.generations where id = %s", (d["gen_a"],)) == []
    assert _rows(conn, "authenticated", d["b"], "select id from public.generations where user_id = %s", (d["a"],)) == []


def test_generations_anon_reads_nothing(sens):
    conn, d = sens
    with As(conn, "anon") as cur:
        try:
            cur.execute("select count(*) from public.generations")
            assert cur.fetchone()[0] == 0
        except errors.InsufficientPrivilege:
            pass


@pytest.mark.parametrize("who,target", [("b", "gen_a"), ("a", "gen_a")])
@pytest.mark.parametrize("col,val", [
    ("status", "'success'"),
    ("outputs", """'{"storage_paths": ["x/y.png"]}'::jsonb"""),
    ("kie_task_id", "'task'"),
    ("credits_consumed", "999"),
    ("error", "'x'"),
])
def test_generations_authenticated_cannot_update(sens, who, target, col, val):
    """Sin UPDATE para authenticated (0017): ni siquiera el dueño toca columnas protegidas."""
    conn, d = sens
    _denied(conn, "authenticated", d[who], f"update public.generations set {col} = {val} where id = %s", (d[target],))


@pytest.mark.parametrize("who", ["a", "b"])
def test_generations_authenticated_cannot_delete(sens, who):
    conn, d = sens
    _denied(conn, "authenticated", d[who], "delete from public.generations where id = %s", (d["gen_a"],))


def test_generations_b_cannot_insert_for_a(sens):
    conn, d = sens
    _denied(conn, "authenticated", d["b"],
            "insert into public.generations (user_id, kind, model) values (%s, 'static', 'm')", (d["a"],))


@pytest.mark.parametrize("cols,vals", [
    ("status", "'success'"),
    ("outputs", """'{"storage_paths": ["x/y.png"]}'::jsonb"""),
    ("credits_consumed", "999"),
    ("kie_task_id", "'t'"),
])
def test_generations_owner_cannot_plant_rows(sens, cols, vals):
    conn, d = sens
    _denied(conn, "authenticated", d["a"],
            f"insert into public.generations (user_id, kind, model, {cols}) values (%s, 'static', 'm', {vals})",
            (d["a"],))


def test_generations_service_role_can_write(sens):
    """service_role (bypassrls + GRANT explícito) sigue pudiendo INSERT/UPDATE: es la ruta de la app."""
    conn, d = sens
    with As(conn, "service_role") as cur:
        cur.execute("update public.generations set status = 'fail' where id = %s", (d["gen_a"],))
        assert cur.rowcount == 1
        cur.execute("insert into public.generations (user_id, kind, model) values (%s, 'video', 'm')", (d["a"],))


# ---- shopify_stores ----
def test_shopify_b_cannot_read_a_store(sens):
    conn, d = sens
    assert _rows(conn, "authenticated", d["b"], "select shop_domain from public.shopify_stores where user_id = %s", (d["a"],)) == []
    assert _rows(conn, "authenticated", d["b"], "select shop_domain from public.shopify_stores where shop_domain = %s",
                 (f"rls-a-{d['tag']}.myshopify.com",)) == []


def test_shopify_owner_reads_safe_columns(sens):
    conn, d = sens
    rows = _rows(conn, "authenticated", d["a"], "select shop_domain, uninstalled_at from public.shopify_stores")
    assert rows == [(f"rls-a-{d['tag']}.myshopify.com", None)]


@pytest.mark.parametrize("cols", ["access_token_ciphertext", "access_token_iv", "*", "access_token_ciphertext, access_token_iv"])
def test_shopify_owner_cannot_read_token_columns(sens, cols):
    conn, d = sens
    _denied(conn, "authenticated", d["a"], f"select {cols} from public.shopify_stores where user_id = %s", (d["a"],))


@pytest.mark.parametrize("sql", [
    "insert into public.shopify_stores (user_id, shop_domain) values ('{a}', 'squat-{tag}.myshopify.com')",
    "update public.shopify_stores set shop_domain = 'moved-{tag}.myshopify.com' where user_id = '{a}'",
    "update public.shopify_stores set installed_at = now() where user_id = '{a}'",
    "update public.shopify_stores set uninstalled_at = now() where user_id = '{a}'",
    "update public.shopify_stores set scopes = 'x' where user_id = '{a}'",
    "delete from public.shopify_stores where user_id = '{a}'",
])
def test_shopify_owner_cannot_write(sens, sql):
    conn, d = sens
    _denied(conn, "authenticated", d["a"], sql.format(**d))


def test_shopify_b_cannot_squat_domain_or_touch_a(sens):
    conn, d = sens
    _denied(conn, "authenticated", d["b"],
            "insert into public.shopify_stores (user_id, shop_domain) values (%s, %s)",
            (d["b"], f"rls-a-{d['tag']}.myshopify.com"))
    _denied(conn, "authenticated", d["b"], "update public.shopify_stores set shop_domain = 'x.myshopify.com' where user_id = %s", (d["a"],))
    _denied(conn, "authenticated", d["b"], "delete from public.shopify_stores where user_id = %s", (d["a"],))


def test_shopify_anon_reads_nothing(sens):
    conn, d = sens
    _denied(conn, "anon", None, "select shop_domain from public.shopify_stores")


# ---- user_api_keys: ningún privilegio ----
@pytest.mark.parametrize("who", ["a", "b", "anon"])
@pytest.mark.parametrize("sql", [
    "select * from public.user_api_keys",
    "select ciphertext from public.user_api_keys",
    "select iv from public.user_api_keys",
    "select last4 from public.user_api_keys",
    "select count(*) from public.user_api_keys",
    "insert into public.user_api_keys (user_id, provider, ciphertext, iv, last4) values ('{a}', 'claude', 'x', 'y', 'z')",
    "update public.user_api_keys set ciphertext = 'x' where user_id = '{a}'",
    "update public.user_api_keys set provider = 'claude' where user_id = '{a}'",
    "delete from public.user_api_keys where user_id = '{a}'",
])
def test_user_api_keys_no_privileges(sens, who, sql):
    conn, d = sens
    role = "anon" if who == "anon" else "authenticated"
    _denied(conn, role, None if who == "anon" else d[who], sql.format(**d))


def test_user_api_keys_service_role_works(sens):
    conn, d = sens
    with As(conn, "service_role") as cur:
        cur.execute("select last4 from public.user_api_keys where user_id = %s", (d["a"],))
        assert cur.fetchone() == ("abcd",)


# ---- subscriptions ----
def test_subscriptions_read_scope(sens):
    conn, d = sens
    assert len(_rows(conn, "authenticated", d["a"], "select id from public.subscriptions where id = %s", (d["sub_a"],))) == 1
    assert _rows(conn, "authenticated", d["b"], "select id from public.subscriptions where id = %s", (d["sub_a"],)) == []
    with As(conn, "anon") as cur:
        try:
            cur.execute("select count(*) from public.subscriptions")
            assert cur.fetchone()[0] == 0
        except errors.InsufficientPrivilege:
            pass


@pytest.mark.parametrize("who", ["a", "b"])
@pytest.mark.parametrize("target", ["a", "b"])
@pytest.mark.parametrize("sql", [
    "insert into public.subscriptions (user_id, plan) values ('{t}', 'pro')",
    "update public.subscriptions set plan = 'pro' where user_id = '{t}'",
    "update public.subscriptions set status = 'active' where user_id = '{t}'",
    "delete from public.subscriptions where user_id = '{t}'",
])
def test_subscriptions_cannot_write(sens, who, target, sql):
    """Propia o ajena: 0017 revoca INSERT/UPDATE/DELETE (y la RLS tampoco tiene policy de escritura)."""
    conn, d = sens
    _denied(conn, "authenticated", d[who], sql.format(t=d[target]))
    with conn.cursor() as c:
        c.execute("select plan from public.subscriptions where user_id = %s", (d[target],))
        assert c.fetchone() == ("free",)


# ---- profiles ----
def test_profiles_read_and_update_scope(sens):
    conn, d = sens
    assert len(_rows(conn, "authenticated", d["a"], "select id from public.profiles where id = %s", (d["a"],))) == 1
    assert _rows(conn, "authenticated", d["b"], "select id from public.profiles where id = %s", (d["a"],)) == []
    with As(conn, "authenticated", d["b"]) as cur:
        cur.execute("update public.profiles set display_name = 'hacked' where id = %s", (d["a"],))
        assert cur.rowcount == 0
    with As(conn, "authenticated", d["a"]) as cur:
        cur.execute("update public.profiles set display_name = 'mine' where id = %s", (d["a"],))
        assert cur.rowcount == 1


def test_profiles_cannot_reassign_id(sens):
    """UPDATE de la propia fila con id ajeno/nuevo: WITH CHECK (id = auth.uid()) lo rechaza."""
    conn, d = sens
    _denied(conn, "authenticated", d["a"], "update public.profiles set id = %s where id = %s", (d["b"], d["a"]))
    _denied(conn, "authenticated", d["a"], "update public.profiles set id = %s where id = %s", (str(uuid.uuid4()), d["a"]))


# ---- storage ----
def test_generations_bucket_private_with_select_only_policy(env):
    conn, _ = env
    with conn.cursor() as c:
        c.execute("select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'generations'")
        public, size, mimes = c.fetchone()
        assert public is False
        assert size == 52428800
        assert sorted(mimes) == ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"]
        c.execute(
            """select cmd, roles::text, coalesce(qual, '') || coalesce(with_check, '')
               from pg_policies where schemaname = 'storage' and tablename = 'objects'
                 and policyname like 'generations_objects_%'"""
        )
        rows = c.fetchall()
        assert [r[0] for r in rows] == ["SELECT"]
        for _cmd, roles, expr in rows:
            assert roles == "{authenticated}"
            assert "generations" in expr and "foldername" in expr and "auth.uid()" in expr
        c.execute("select 1 from pg_policies where schemaname='storage' and policyname = 'avatars_select_public'")
        assert c.fetchone() is not None  # no se rompen las policies de avatars (0011)


def test_generations_objects_select_expression(env):
    conn, d = env
    names = [d["a"], f"{d['a']}/gen/1.png", f"{d['b']}/gen/1.png"]
    try:
        with conn.cursor() as c:
            c.execute("select storage.foldername('u/gen/1.png'), storage.foldername('u')")
            assert c.fetchone() == (["u", "gen"], [])
            for n in names:
                c.execute("insert into storage.objects (bucket_id, name) values ('generations', %s)", (n,))
        with As(conn, "authenticated", d["a"]) as cur:
            cur.execute("select name from storage.objects where bucket_id = 'generations'")
            seen = {r[0] for r in cur.fetchall()}
        assert seen == {f"{d['a']}/gen/1.png"}
    finally:
        with conn.cursor() as c:
            c.execute("delete from storage.objects where bucket_id = 'generations' and name = any(%s)", (names,))

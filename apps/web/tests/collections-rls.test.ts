/**
 * RLS de collections/saved_ads con 2 usuarios reales.
 * Se salta salvo que existan SUPABASE_TEST_URL, SUPABASE_TEST_ANON_KEY y SUPABASE_TEST_SERVICE_ROLE_KEY
 * (usar una BD local/efímera con migraciones 0001–0009; NUNCA staging/prod).
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.SUPABASE_TEST_URL;
const anon = process.env.SUPABASE_TEST_ANON_KEY;
const service = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;
const enabled = Boolean(url && anon && service);

describe.skipIf(!enabled)("RLS colecciones (2 usuarios)", () => {
  const admin = enabled ? createClient(url!, service!, { auth: { persistSession: false } }) : null!;
  const users: { id: string; client: SupabaseClient }[] = [];
  let adId = 0;
  let colA = "";

  async function makeUser(tag: string) {
    const email = `rls-${tag}-${Date.now()}@example.test`;
    const password = `Pw-${crypto.randomUUID()}`;
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) throw error;
    const client = createClient(url!, anon!, { auth: { persistSession: false } });
    const s = await client.auth.signInWithPassword({ email, password });
    if (s.error) throw s.error;
    return { id: data.user.id, client };
  }

  beforeAll(async () => {
    users.push(await makeUser("a"), await makeUser("b"));
    const ad = await admin
      .from("ads")
      .insert({ platform: "meta", ad_archive_id: `rls-${Date.now()}`, page_id: "rls" })
      .select("id")
      .single();
    if (ad.error) throw ad.error;
    adId = ad.data.id;
    const c = await users[0].client
      .from("collections")
      .insert({ user_id: users[0].id, name: "Privada A" })
      .select("id")
      .single();
    if (c.error) throw c.error;
    colA = c.data.id;
    const s = await users[0].client
      .from("saved_ads")
      .insert({ user_id: users[0].id, collection_id: colA, ad_id: adId });
    if (s.error) throw s.error;
  });

  afterAll(async () => {
    if (adId) await admin.from("ads").delete().eq("id", adId);
    for (const u of users) await admin.auth.admin.deleteUser(u.id);
  });

  it("B no lee colecciones ni guardados de A", async () => {
    const b = users[1].client;
    expect((await b.from("collections").select("id").eq("id", colA)).data).toEqual([]);
    expect((await b.from("saved_ads").select("id").eq("collection_id", colA)).data).toEqual([]);
  });

  it("B no puede renombrar ni borrar la colección de A", async () => {
    const b = users[1].client;
    const upd = await b.from("collections").update({ name: "hack" }).eq("id", colA).select("id");
    expect(upd.data ?? []).toEqual([]);
    const del = await b.from("collections").delete().eq("id", colA).select("id");
    expect(del.data ?? []).toEqual([]);
    const still = await users[0].client.from("collections").select("name").eq("id", colA).single();
    expect(still.data?.name).toBe("Privada A");
  });

  it("B no puede crear filas a nombre de A ni guardar en la colección de A", async () => {
    const b = users[1].client;
    const asA = await b.from("collections").insert({ user_id: users[0].id, name: "x" });
    expect(asA.error).not.toBeNull();
    const intoA = await b
      .from("saved_ads")
      .insert({ user_id: users[1].id, collection_id: colA, ad_id: adId });
    expect(intoA.error).not.toBeNull();
  });
});

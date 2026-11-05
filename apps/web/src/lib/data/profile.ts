import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { shouldUseMocks } from "@/lib/data/source";
import {
  isUniqueViolation,
  type Profile,
  type ProfileUpdate,
} from "@/lib/profile/schema";

const MOCK_PROFILE: Profile = {
  username: "demo",
  display_name: "Demo",
  bio: null,
  website: null,
  store_url: null,
  socials: {},
  avatar_path: null,
};

// Perfil mock en memoria (solo con shouldUseMocks()).
let mockState: Profile = { ...MOCK_PROFILE };

const COLUMNS = "username, display_name, bio, website, store_url, socials, avatar_path";

export function avatarPublicUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/avatars/${path}`;
}

export const getMyProfile = cache(async (): Promise<Profile | null> => {
  if (shouldUseMocks()) return mockState;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select(COLUMNS)
    .eq("id", auth.user.id)
    .maybeSingle();
  if (error || !data) return null;
  return {
    ...data,
    username: data.username ?? null,
    display_name: data.display_name ?? "",
    socials: (data.socials ?? {}) as Profile["socials"],
  } as Profile;
});

export type UpdateResult =
  | { ok: true; profile: Profile }
  | { ok: false; code: "unauthorized" | "username_taken" | "error"; message?: string };

export async function isUsernameAvailable(username: string): Promise<boolean> {
  if (shouldUseMocks()) return username !== "admin";
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();
  // Con RLS solo se ve el perfil propio: la unique violation (23505) cubre el resto.
  return !data || data.id === auth.user?.id;
}

export async function updateMyProfile(input: ProfileUpdate): Promise<UpdateResult> {
  if (shouldUseMocks()) {
    mockState = { ...mockState, ...input, avatar_path: input.avatar_path ?? mockState.avatar_path };
    return { ok: true, profile: mockState };
  }
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, code: "unauthorized" };

  const patch: Record<string, unknown> = {
    username: input.username,
    display_name: input.display_name,
    bio: input.bio,
    website: input.website,
    store_url: input.store_url,
    socials: Object.fromEntries(
      Object.entries(input.socials).filter(([, v]) => v),
    ),
  };
  if (input.avatar_path !== undefined) patch.avatar_path = input.avatar_path;

  const { data, error } = await supabase
    .from("profiles")
    .update(patch)
    .eq("id", auth.user.id)
    .select(COLUMNS)
    .single();
  if (error) {
    if (isUniqueViolation(error)) return { ok: false, code: "username_taken" };
    return { ok: false, code: "error", message: error.message };
  }
  return { ok: true, profile: data as Profile };
}

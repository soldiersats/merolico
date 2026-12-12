import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);
  try {
    const { username, password } = await req.json();
    const normalizedUsername = String(username ?? "").trim().toLowerCase();
    const secret = String(password ?? "");
    if (!/^[a-z0-9_]{3,20}$/.test(normalizedUsername) || secret.length < 8 || secret.length > 256) {
      return json({ error: "Usuario o contraseña incorrectos." }, 400);
    }
    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) {
      console.error("Faltan variables de entorno de Supabase.");
      return json({ error: "El acceso por usuario no está disponible temporalmente." }, 500);
    }
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: profile, error: profileError } = await admin.from("profiles").select("id").eq("username", normalizedUsername).maybeSingle();
    if (profileError || !profile) return json({ error: "Usuario o contraseña incorrectos." }, 401);
    const { data: userData, error: userError } = await admin.auth.admin.getUserById(profile.id);
    const email = userData?.user?.email;
    if (userError || !email) return json({ error: "Usuario o contraseña incorrectos." }, 401);
    const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await authClient.auth.signInWithPassword({ email, password: secret });
    if (error || !data.session) return json({ error: "Usuario o contraseña incorrectos." }, 401);
    return json({ session: { access_token: data.session.access_token, refresh_token: data.session.refresh_token } });
  } catch (error) {
    console.error("username-login error:", error);
    return json({ error: "No se pudo completar el inicio de sesión." }, 400);
  }
});
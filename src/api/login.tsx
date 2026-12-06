import { supabase } from "@/lib/supabase";
import type { LoginValues } from "@/schema/login";


export async function loginApi(data: LoginValues) {

  const { data: response, error } =
    await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });


  if (error) {
    throw error;
  }


  return response;
}
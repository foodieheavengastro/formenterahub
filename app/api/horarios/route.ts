import { getPlaceHours } from "@/lib/island/hours";

export async function GET() {
  return Response.json(await getPlaceHours());
}

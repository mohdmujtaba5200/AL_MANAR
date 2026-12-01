import { getData } from '@/lib/data';
import { excerptOf } from '@/lib/util';

export const dynamic = 'force-static';

// A small list of every article (no full text) that the Search page downloads once.
export async function GET() {
  const d = await getData();
  return Response.json(d.articles.map((a) => ({ id: a.id, t: a.title, a: a.author, c: d.label(a.category), e: excerptOf(a, 180) })));
}

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { ImagePlaceholder } from '@/lib/placeholder-images';

export interface Article {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  category: string;
  image?: ImagePlaceholder;
}

interface ArticleCardProps {
  article: Article;
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader className="p-0">
        {article.image && (
          <div className="relative aspect-video w-full">
            <Image
              src={article.image.imageUrl}
              alt={article.image.description}
              fill
              className="object-cover"
              data-ai-hint={article.image.imageHint}
            />
          </div>
        )}
      </CardHeader>
      <CardContent className="flex-1 p-6">
        <Badge variant="secondary" className="mb-2 capitalize">{article.category}</Badge>
        <CardTitle className="text-lg leading-tight mb-2">
          <Link href={article.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
            {article.title}
          </Link>
        </CardTitle>
        <CardDescription>{article.summary}</CardDescription>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <p className="text-xs text-muted-foreground">
            Source: {article.source}
        </p>
      </CardFooter>
    </Card>
  );
}

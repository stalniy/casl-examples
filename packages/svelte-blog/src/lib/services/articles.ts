import { subject } from '@casl/ability';
import { requestWithSession } from '../stores/session';

export interface Article {
  id: string;
  title: string;
  body: string;
  published: boolean;
  author: string;
  createdBy?: { email: string };
  createdAt?: string;
}

type ArticleInput = Pick<Article, 'title' | 'body'> & Partial<Pick<Article, 'published'>>;

export async function listArticles() {
  const { items } = await requestWithSession<{ items: Article[] }>('/articles');
  return items.map((item) => subject('Article', item));
}

export async function loadArticle(id: string) {
  const { item } = await requestWithSession<{ item: Article }>(`/articles/${encodeURIComponent(id)}`);
  return subject('Article', item);
}

export async function saveArticle(data: ArticleInput, id?: string) {
  if (id) {
    await requestWithSession(`/articles/${encodeURIComponent(id)}`, { method: 'PATCH', data });
  } else {
    await requestWithSession('/articles', { method: 'POST', data });
  }
}

export async function deleteArticle(id: string) {
  await requestWithSession(`/articles/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

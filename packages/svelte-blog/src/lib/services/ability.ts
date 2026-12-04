import { createMongoAbility } from '@casl/ability';
import type { ForcedSubject, MongoAbility, RawRuleOf } from '@casl/ability';
import type { Article } from './articles';

export type ArticleSubject = Article & ForcedSubject<'Article'>;
type Action = 'manage' | 'create' | 'read' | 'update' | 'delete' | 'publish';
export type AppAbility = MongoAbility<[Action, 'Article' | 'all' | ArticleSubject]>;
export type AppRule = RawRuleOf<AppAbility>;

export const guestRules: AppRule[] = [
  { action: 'read', subject: 'Article', conditions: { published: true } },
];

export function createAppAbility() {
  return createMongoAbility<AppAbility>();
}

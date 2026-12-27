import type { BookplateId } from './resolver';
import { ISSUE_01_BOOKPLATE_PATH } from './issue01Path';
import { ISSUE_02_BOOKPLATE_PATH } from './issue02Path';
import { ENGINEERING_BOOKPLATE_PATH } from './engineeringPath';
import { LEXICON_BOOKPLATE_PATH } from './lexiconPath';
import { ESSAY_BOOKPLATE_PATH } from './essayPath';
import { SYSTEMS_BOOKPLATE_PATH } from './systemsPath';

export const ALL_BOOKPLATE_IDS: readonly BookplateId[] = [
  'issue01',
  'issue02',
  'engineering',
  'lexicon',
  'essay',
  'systems',
] as const;

export const BOOKPLATE_PATHS: Record<BookplateId, string> = {
  issue01: ISSUE_01_BOOKPLATE_PATH,
  issue02: ISSUE_02_BOOKPLATE_PATH,
  engineering: ENGINEERING_BOOKPLATE_PATH,
  lexicon: LEXICON_BOOKPLATE_PATH,
  essay: ESSAY_BOOKPLATE_PATH,
  systems: SYSTEMS_BOOKPLATE_PATH,
};

export function getBookplatePath(id: BookplateId): string {
  return BOOKPLATE_PATHS[id];
}

import { LearningDb } from '../storage/db.ts';
import { LearningRepository } from '../storage/repository.ts';

/** Single database connection for the app. */
export const db = new LearningDb();
export const repo = new LearningRepository(db);

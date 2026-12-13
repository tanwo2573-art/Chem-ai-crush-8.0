export type Review = 'draft'|'scientific'|'pedagogical'|'published'|'archived';
export function formalEligible(item:{status:Review;scienceReview?:string;pedagogyReview?:string}) {
  return item.status==='published' && !!item.scienceReview?.trim() && !!item.pedagogyReview?.trim();
}
// Read model only. Actor, timestamp and marks must come from the trusted source.
export interface Activity {
  source:'academy'|'lab3d'|'unt'|'olympiad'|'pisa'|'live';
  studentId:string;
  activityId:string;
  recordedAt:string;
  score:number;
  max:number;
  origin:'practice'|'server';
}
export function percentage(a:Pick<Activity,'score'|'max'>){
  if(!Number.isFinite(a.score)||!Number.isFinite(a.max)||a.max<=0||a.score<0||a.score>a.max) return null;
  return Math.round(100*a.score/a.max);
}

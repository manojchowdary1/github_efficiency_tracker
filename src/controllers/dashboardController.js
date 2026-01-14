import { startData } from '../services/prService.js';
import { processReviews } from '../services/reviewService.js';
import { calculateDevRankings, calculateRevRankings } from '../utils/scores.js';
const getDashboardData = async (repo, token, pool) => {
    let devMap = {}; 
    let revMap = {}; 
    const { pullRequests, stats } = await startData(repo, token, pool, devMap, revMap);
    let totalReviewCount = 0;
    for (let pr of pullRequests) {
    const person = pr.user.login;
    const count = await processReviews(pr, token, pool, devMap, revMap, person);
    totalReviewCount += count;
    }
    const devRankings = calculateDevRankings(devMap);
    const revRankings = calculateRevRankings(revMap);
    return {
        prcount: stats.prcount,
        totalloc: stats.totalloc,
        avgMergeTime: (stats.mergeHoursSum / stats.successfulMerges).toFixed(2),
        collabrarionfriction: totalReviewCount / stats.prcount,
        totalreviews: totalReviewCount,
        successfulMerges: stats.successfulMerges,
        devList: devRankings,
        revList: revRankings,
        repo: repo
    };
};
export { getDashboardData };
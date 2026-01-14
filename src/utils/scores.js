const speeduser = (usercommits) => {
let totalspeed = 0;
let lastcommit = null;
if (!usercommits || usercommits.length === 0) return 0;
const sortcommits = [...usercommits].sort((a, b) => new Date(a.date) - new Date(b.date)); // old vi mundhu untai kothavi tarvta untai
sortcommits.forEach((commit) => {
    const commitdate = new Date(commit.date);
    if (lastcommit) {
    const ti = Math.abs(commitdate - lastcommit) / 36e5;
    const effectiveTi = ti > 1 ? 1 : (ti < 0.01 ? 0.01 : ti);
    if (ti > 0) {
        const addition = commit.additions || 0;
        const deletion = commit.deletions || 0;
        const loc = addition + (deletion * 0.1);
        const lpm = loc / (effectiveTi * 60);
        let currentvelocity = 0;
        if (lpm > 20) {
        currentvelocity = (20 * 60) / Math.pow(effectiveTi, 2);
        } else {
        currentvelocity = loc / Math.pow(effectiveTi, 2);
        }
        totalspeed += (currentvelocity / 1000);
        }
        }
        lastcommit = commitdate;
    });
const finalSpeed = totalspeed / usercommits.length;
return finalSpeed > 500 ? 500 : finalSpeed;
};

const calculateDevRankings = (devMap) => {
    return Object.keys(devMap).map(username => {
    const d = devMap[username];
    const codingimpact= d.codingscore || 0;

    const speed = speeduser(d.commits || []);// calculate speed based on commits
    const reviewComments = d.review_comments || 0;// total review comments received
    const avgperPR = d.count > 0 ? (d.time / d.count) : 0;// average time taken per PR in hours
    let speedpanilaty=0;
    if(avgperPR>24){
        speedpanilaty = (avgperPR - 24) * 2; // ante oka developer pr ni complete cheyadam lo 24 hours kanna ekkuva time teesukunte dani ki penalty ivvadam
    }
    const reviewPenalty = reviewComments * 5;  //ante oka developer manchifa code rayakuna  dani meeda ekkuva review comments vaste dani ki penalty ivvadam
    const velocity = d.totalMomentum > 500 ? 500 : d.totalMomentum;
    const momentum = Math.min(d.totalMomentum / 5, 50);
    const finalScore = (d.count * 5)  + (speed * 5)+ codingimpact+momentum - reviewPenalty-speedpanilaty;
    return {
        user: username, 
        score: finalScore.toFixed(2), 
        prs: d.count, 
        speed: speed.toFixed(2), 
        cleanmerges: d.cleanmerges || 0,
        momentum: momentum.toFixed(2),
        codingimpact: codingimpact.toFixed(2),
        reviewComments: reviewComments,
        speedpanilaty: speedpanilaty.toFixed(2),    
        avgperPR: avgperPR.toFixed(2),
        developervelocity: velocity.toFixed(2) 
        };
}).sort((a, b) => b.score - a.score);
};
const calculateRevRankings = (revMap) => {
    return Object.keys(revMap).map(username => {
    const r = revMap[username];
    const taskCount = r.count || r.taskCount || 0;// total reviews done
    const waitTime = r.time || r.waitTime || 0; // total time spent in hours for reviews
    const blindmerges = r.blindmerges || 0; //code lo okka comment kuda pettakunda, asalu chudakunda direct ga Approve kotti merge.
    const avgWait = taskCount > 0 ? (waitTime / taskCount) : 0;// average time taken per review in hours
    const finalScore = (taskCount * 25) - (avgWait * 5) - (blindmerges * 5);
    return { 
            user: username, 
            score: isNaN(finalScore) ? "0.00" : finalScore.toFixed(2), 
            reviews: taskCount, 
            latency: avgWait.toFixed(2), // average time taken per review
            blindmerges: blindmerges 
        };
    }).sort((a, b) => b.score - a.score);
};

export { calculateDevRankings, calculateRevRankings };
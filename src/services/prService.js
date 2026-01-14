import axios from 'axios';
const startData = async (repo, token, pool, devMap) => {
const response = await axios.get(`https://api.github.com/repos/${repo}/pulls?state=closed&per_page=100`, {
        headers: { Authorization: `token ${token}` }
});
const pullRequests = response.data;
let stats = { prcount: 0, totalloc: 0, mergeHoursSum: 0, successfulMerges: 0 };
for (let pr of pullRequests) {
    stats.prcount++;
    const person = pr.user.login;
    if (!devMap[person]) {
        devMap[person] = { count: 0, loc: 0, time: 0, cleanmerges: 0, totalMomentum: 0, commits: [], codingscore: 0, review_comments: 0 };
        }

    await pool.query('INSERT INTO users(github_username) VALUES($1) ON CONFLICT DO NOTHING', [person]);
    const userData = await pool.query('SELECT user_id FROM users WHERE github_username=$1', [person]);
    const author_id = userData.rows[0].user_id;
    const prDetails = await axios.get(pr.url, { headers: { Authorization: `token ${token}` } });
    const info = prDetails.data;
    // review_comments antenemo prathi line medha manam ichedi comments antemo over all ante pr medha ichevi change logic ala anukovachu
    const totalcomments=(info.review_comments || 0) + (info.comments || 0);
    devMap[person].review_comments += totalcomments;

    const currentLoc = info.additions + info.deletions;
    stats.totalloc += currentLoc;
    devMap[person].count += 1;
    devMap[person].loc += currentLoc;
    // ikda prathi pr lo unna commit details ni fetch chesi coding impact calculate chestunam docs nunchi vachina formula kosam idhiu chesina
    const comres = await axios.get(pr.commits_url, { headers: { Authorization: `token ${token}` } });
    const cominfo = comres.data;
    let summation = 0;
    let lastcommit = new Date(pr.created_at);
    for (let c of cominfo) {
    const commitDetail = await axios.get(c.url, { headers: { Authorization: `token ${token}` } });
    const files = commitDetail.data.files || [];
    let commitscore = 0;
    //Kotha file chesthe 10 marks, unnadi modify chesthe 5 marks, delete chesthe 2 marks .
    files.forEach(file => {               
    if (file.status === 'added') commitscore += 10;
    else if (file.status === 'modified') commitscore += 5;
    else if (file.status === 'removed') commitscore += 2; 
    // oka file-lo different places lo logic marchadam .          
    const hunks = file.patch ? Math.floor(file.patch.split('@@').length / 2) : 0;
    commitscore += (hunks * 4); // patch ante code changes anedi and hunks enni differnt places code blocks  marchado annni marks ani.
    commitscore += (file.additions * 0.14); // new code raayamtam easy andhuke takkuva weightage istuna ikda
    commitscore += (file.deletions * 0.28); //code clean cheyatam kastam so andhuke ekkuva weightage istuna
    });
    devMap[person].codingscore += commitscore;
  
    // vaadu prathi commit lo em cheshado enni line add and ddelete chesadu dhani batti  summation lo manam loc/td to chustunam a gap lo
    const commitStats = commitDetail.data.stats || { additions: 0, deletions: 0, total: 0 };
    devMap[person].commits.push({
        date: c.commit.author.date,
        additions: commitStats.additions,
        deletions: commitStats.deletions
    });
    const loc = commitStats.total;

    //Okka commit ki inko commit ki madhya gap calculate chesi dani base chesukoni momentum calculate chestuna
    const commitDate = new Date(c.commit.author.date);
    const td = Math.abs(commitDate - lastcommit) / 36e5;
    if (td > 0.05) { //minimum 3 minutes gap tesukunte ee madhya jjaraiogina commits anni bimisstake anukuntuna ikda
    summation += (loc / td);
    }
    //update chestuna commit ni
    lastcommit = commitDate;
    }
 
    // oka pr ki sambandhinchi total duration calculate chesi dani base chesukoni total duration tho divide chestuna momentum calculate chestuna
    const totalduration = pr.merged_at ? Math.abs(new Date(pr.merged_at) - new Date(pr.created_at)) / 36e5 : 0;
    let momentum = totalduration > 0 ? (summation / totalduration) / 10 : 0;
    devMap[person].totalMomentum += momentum;

    if (pr.merged_at) {
    stats.successfulMerges++;
    stats.mergeHoursSum += totalduration;
    devMap[person].time += totalduration;
    }

    await pool.query(
        `INSERT INTO pull_requests (github_pr_number, author_id, loc_added, loc_removed, created_at, merged_at)
         VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING`,
        [pr.number, author_id, info.additions, info.deletions, pr.created_at, pr.merged_at]
    );
    }
    return { pullRequests, stats };
};

export { startData };
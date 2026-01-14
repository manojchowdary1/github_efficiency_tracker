import axios from 'axios';
const processReviews = async (pr, token, pool, devMap, revMap, person) => {
 const reviewData = await axios.get(`${pr.url}/reviews`, {
 headers: { Authorization: `token ${token}` }
    });

    const reviews = reviewData.data;
    const requestedreviewers = (pr.requested_reviewers || []).map(rv => rv.login);
    const actualreviews = reviews.map(rv => rv.user.login);

    requestedreviewers.forEach(reviewer => {
        if (!revMap[reviewer]) {
            revMap[reviewer] = { count: 0, time: 0, blindmerges: 0 };
        }
        if (pr.merged_at && !actualreviews.includes(reviewer)) {
            revMap[reviewer].blindmerges += 1;
        }
    });

    const isclean = !reviews.some(r => r.state === 'CHANGES_REQUESTED');
    if (isclean && pr.merged_at) {
        devMap[person].cleanmerges += 1;
    }

    let reviewcount = 0;
    for (let r of reviews) {
        reviewcount++;
        const reviewer = r.user.login;

    if (!revMap[reviewer]) {
        revMap[reviewer] = { count: 0, time: 0, blindmerges: 0 };
    }
     
    //Latency = Time / Count
    revMap[reviewer].count += 1;
    const gap = Math.abs(new Date(r.submitted_at) - new Date(pr.created_at)) / 36e5;
    revMap[reviewer].time += gap;
    
    //Thana code-ki thane review comments isthe ignore chesthunnam
    if (reviewer !== person && r.state !== 'COMMENTED') {
    await pool.query('INSERT INTO users(github_username) VALUES($1) ON CONFLICT DO NOTHING', [reviewer]);
    const revDbInfo = await pool.query('SELECT user_id FROM users WHERE github_username=$1', [reviewer]);
    const rev_id = revDbInfo.rows[0].user_id;

    await pool.query(
    'INSERT INTO reviews (pr_id, reviewer_id, submitted_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
        [pr.number, rev_id, r.submitted_at]
            );
        }
    }
    return reviewcount;
};

export { processReviews };
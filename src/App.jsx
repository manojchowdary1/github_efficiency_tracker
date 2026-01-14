import React from "react";
import { useState, useEffect } from "react";
import './App.css';

const App = () => {
    const [metrics, setMetrics] = useState(null);
    const meturl = 'http://localhost:3000/api/dashboard';

    useEffect(() => {
        fetch(meturl)
            .then(response => response.json())
            .then(data => setMetrics(data))
            .catch(error => console.error('Error:', error));
    }, []);

    if (!metrics) {
        return <div> Loading... </div>;
    }

return (
<div>
 <header className="dashboard-header">
    <h1>Git Tracker Dashboard</h1>  
    <p>Project-Repo: {metrics.repo}</p>
</header>
<div className="container">
    <div className="total-data"> 
    <div className="card">
        <h3>Total PRs</h3>
        <p>{metrics.prcount}</p>
    </div>
    <div className="card">
        <h3>Total LOC</h3>
        <p>{metrics.totalloc}</p>
    </div>
    <div className="card">
        <h3>Avg Merge Time</h3> 
        <p>{metrics.avgMergeTime} hrs</p>   
    </div>
    <div className="card">
        <h3>Total Reviews</h3>
        <p>{metrics.totalreviews}</p>
    </div >
    <div className="card">
        <h3>Successful Merges</h3>
        <p>{metrics.successfulMerges}</p>
    </div>
        <div className="card">
        <h3>Collaboration Friction</h3>
    <p>{metrics.collabrarionfriction.toFixed(2)}</p>
 </div>
 </div>
                
<div className="table-section">
    <div className="table-wrapper">
    <h2>Developer Efficiency</h2>
        <table className="styled-table" border={'1'}>
        <tr className="bold">
        <td>Rank</td>
        <td>User</td>
       
        <td>PRs</td>
        <td>Clean Merges</td>
        <td>Coding Impact</td>
        <td>review comments</td>
       
        <td>Speed</td>
        <td>momentum</td>
         <td>Score</td>
        
        </tr>
                            
                        
{metrics.devList.map((dev, index) => (
        <tr key={index}>
        <td>{index + 1}</td>
        <td>{dev.user}</td>
       
      <td>{dev.prs}</td>
        <td>{dev.cleanmerges}</td>
        <td>{dev.codingimpact}</td>
        <td>{dev.reviewComments}</td>
        
      <td>{dev.speed}</td>
        <td>{dev.momentum}</td>
      <td>{dev.score}</td>
      
</tr>
)
)
}
                           
</table>
</div>
<div className="table-wrapper">
    <h2>Reviewer Performance</h2>
    <table className="styled-table" border="1">
    <tr className="bold">
     <td>Rank</td>
    <td>User</td>
    <td>Score</td>
    <td>Reviews</td>
    <td>Blind Merges</td>
    <td>Latency</td>
    </tr>
                           
    {metrics.revList.map((rev, index) => (
         <tr key={index}>
            <td>{index + 1}</td>
            <td>{rev.user}</td>
            <td>{rev.score}</td>
            <td>{rev.reviews}</td>
            <td>{rev.blindmerges}</td>
            <td>{rev.latency}</td>
        </tr>
    )
    )
    }
    </table>
</div>
</div>
 </div>
</div>
);
};

export default App;
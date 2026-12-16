function addGame(team,scored,conceded)
{
    team.played++;
    team.gf+=scored;
    team.ga+=conceded;
    if(scored>conceded)
    {
        team.wins++;
        team.form+="W";
    }
    else if(scored===conceded)
    {
        team.draws++;
        team.form+="D";
    }
    else
    {
        team.losses++;
        team.form+="L";
    }
}

function above(a,b)
{
    if(a.points!==b.points)
        return a.points>b.points;
    if(a.gd!==b.gd)
        return a.gd>b.gd;
    if(a.gf!==b.gf)
        return a.gf>b.gf;
    return a.id<b.id;
}

function calculateTable(preview)
{
    let teams=[];
    for(let i=0;i<league.clubs.length;i++)
    {
        teams.push({
            id: i, played: 0, remaining: 0, wins: 0, draws: 0, losses: 0,
            gf: 0, ga: 0, gd: 0, points: 0, form: ""
        });
    }

    for(let i=0;i<league.matches.length;i++)
    {
        let game=league.matches[i];
        let home=teams[game.home];
        let away=teams[game.away];
        let h=game.h;
        let a=game.a;
        if(preview&&preview.id===i)
        {
            h=preview.h;
            a=preview.a;
        }
        if(h==="")
        {
            home.remaining++;
            away.remaining++;
        }
        else
        {
            addGame(home,h,a);
            addGame(away,a,h);
        }
    }

    for(let team of teams)
    {
        team.points=team.wins*3+team.draws;
        team.gd=team.gf-team.ga;
    }

    for(let i=0;i<teams.length-1;i++)
    {
        let best=i;
        for(let j=i+1;j<teams.length;j++)
        {
            if(above(teams[j],teams[best]))
                best=j;
        }
        if(best!==i)
        {
            let temp=teams[i];
            teams[i]=teams[best];
            teams[best]=temp;
        }
    }
    return teams;
}

function showTable(limit,full,preview)
{
    let teams=calculateTable(preview);
    let html='<table class="table table-hover mb-0"><thead><tr><th>#</th><th class="clubColumn">Club</th><th>P</th>';
    if(full)
        html+='<th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th>';
    html+='<th>GD</th><th>Pts</th><th>Form</th></tr></thead><tbody>';
    for(let i=0;i<limit&&i<teams.length;i++)
    {
        let t=teams[i];
        let gd=t.gd;
        if(gd>0)
            gd="+"+gd;
        html+='<tr><td>'+(i+1)+'</td><td class="clubColumn">'+clubName(t.id)+'</td><td>'+t.played+'</td>';
        if(full)
        {
            html+='<td>'+t.wins+'</td><td>'+t.draws+'</td><td>'+t.losses+'</td>'+
                    '<td>'+t.gf+'</td><td>'+t.ga+'</td>';
        }
        html+='<td>'+gd+'</td><td><b>'+t.points+'</b></td><td>';
        for(let result of t.form.slice(-3))
        {
            html+='<span class="result '+result+'">'+result+'</span>';
        }
        html+='</td></tr>';
    }
    get("table").innerHTML=html+'</tbody></table>';
}

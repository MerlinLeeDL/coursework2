const teams=calculateTable();

function average(total,games)
{
    if(games===0)
        return "–";
    return (total/games).toFixed(2);
}

function showStatistics()
{
    let rows="";
    let options="";
    for(let i=0;i<teams.length;i++)
    {
        let t=teams[i];
        let winRate="–";
        if(t.played>0)
            winRate=(100*t.wins/t.played).toFixed(1)+"%";
        let maximum=t.points+3*t.remaining;
        rows+='<tr><td class="clubColumn">'+clubName(t.id)+'</td>'+
                '<td>'+t.played+'</td><td>'+winRate+'</td>'+
                '<td>'+average(t.points,t.played)+'</td>'+
                '<td>'+average(t.gf,t.played)+'</td>'+
                '<td>'+average(t.ga,t.played)+'</td>'+
                '<td>'+t.remaining+'</td><td><b>'+maximum+'</b></td></tr>';
        options+='<option value="'+i+'">'+safe(league.clubs[t.id])+'</option>';
    }
    get("statistics").innerHTML=rows;
    get("selectedClub").innerHTML=options;
}

function projectPoints()
{
    let team=teams[get("selectedClub").value];
    let wins=Number(get("wins").value);
    let draws=Number(get("draws").value);
    let losses=team.remaining-wins-draws;
    let output=get("projection");

    if(losses<0)
    {
        output.textContent="Wins and draws cannot exceed the remaining fixtures.";
        output.classList.add("text-danger");
        return;
    }

    output.classList.remove("text-danger");
    let total=team.points+3*wins+draws;
    output.textContent=team.points+" + 3 × "+wins+" + "+draws+" = "+
                       total+" points. Losses: "+losses+".";
}

function changeClub()
{
    let team=teams[get("selectedClub").value];
    let options="";
    for(let i=0;i<=team.remaining;i++)
    {
        options+='<option value="'+i+'">'+i+'</option>';
    }
    get("wins").innerHTML=options;
    get("draws").innerHTML=options;
    get("wins").value=team.remaining;
    get("record").textContent=team.points+" points · "+team.remaining+" left";
    projectPoints();
}

showStatistics();
changeClub();
get("selectedClub").addEventListener("change",changeClub);
get("wins").addEventListener("change",projectPoints);
get("draws").addEventListener("change",projectPoints);

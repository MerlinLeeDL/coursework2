function matchOptions()
{
    let html="";
    let first=-1;
    for(let i=0;i<league.matches.length;i++)
    {
        let m=league.matches[i];
        let status="FT "+m.h+"–"+m.a;
        if(m.h==="")
        {
            status=m.time;
            if(first===-1)
                first=i;
        }
        html+='<option value="'+i+'">'+dateLabel(m.date)+' · '+safe(league.clubs[m.home])+
                ' v '+safe(league.clubs[m.away])+' · '+status+'</option>';
    }
    get("match").innerHTML=html;
    if(league.match!==undefined)
        get("match").value=league.match;
    else if(first!==-1)
        get("match").value=first;
}

function validScore(value)
{
    let score=Number(value);
    return value!==""&&score>=0&&score<=99&&score%1===0;
}

function preview()
{
    let h=get("h").value;
    let a=get("a").value;
    let valid=validScore(h)&&validScore(a);
    message("",false);
    get("tableTitle").classList.toggle("preview",valid);
    if(valid)
    {
        get("tableTitle").textContent="Preview · unsaved";
        let draft={id: Number(get("match").value), h: Number(h), a: Number(a)};
        showTable(league.clubs.length,false,draft);
    }
    else
    {
        get("tableTitle").textContent="Live standings";
        showTable(league.clubs.length,false);
    }
}

get("h").addEventListener("input",preview);
get("a").addEventListener("input",preview);

function displayMatch()
{
    get("tableTitle").textContent="Live standings";
    get("tableTitle").classList.remove("preview");
    let m=league.matches[get("match").value];
    get("homeName").innerHTML=clubName(m.home);
    get("awayName").innerHTML=clubName(m.away);
    get("h").value=m.h;
    get("a").value=m.a;
    get("undo").hidden=m.h==="";
}

function updateScore(home,away)
{
    let id=Number(get("match").value);
    let m=league.matches[id];
    let oldHome=m.h;
    let oldAway=m.a;
    m.h=home;
    m.a=away;
    league.match=id;
    if(!saveLeague())
    {
        m.h=oldHome;
        m.a=oldAway;
        return;
    }
    matchOptions();
    displayMatch();
    showTable(league.clubs.length,false);
    if(home==="")
        message("Result removed. The game is back in Fixtures.",false);
    else
        message("Score saved. The table has been recalculated.",false);
}

matchOptions();
displayMatch();
showTable(league.clubs.length,false);
get("match").addEventListener("change",function ()
{
    displayMatch();
    showTable(league.clubs.length,false);
    message("",false);
});

get("scores").addEventListener("submit",function (event)
{
    event.preventDefault();
    updateScore(Number(get("h").value),Number(get("a").value));
});

get("undo").addEventListener("click",function ()
{
    updateScore("","");
});

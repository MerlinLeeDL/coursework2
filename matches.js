function matchList(played,short)
{
    let rows="";
    let count=0;
    let filter="";
    if(!short)
        filter=get("filter").value;

    for(let i=0;i<league.matches.length;i++)
    {
        let id=i;
        if(played)
            id=league.matches.length-1-i;
        let m=league.matches[id];
        if((m.h!=="")!==played)
            continue;
        if(filter!==""&&m.home!==Number(filter)&&m.away!==Number(filter))
            continue;

        let middle=m.time;
        let action="Enter score";
        if(played)
        {
            middle=m.h+" – "+m.a;
            action="Edit result";
        }
        rows+='<a class="game" href="scores.html" onclick="choose(\'match\','+id+')">'+
                '<span class="when">'+dateLabel(m.date)+'</span>'+
                '<span class="pair">'+clubName(m.home,true)+'<b>'+middle+'</b>'+clubName(m.away)+'</span>'+
                '<span class="action">'+action+'</span></a>';
        count++;
        if(short&&count===4)
            break;
    }
    if(count===0)
        rows='<p class="p-3">No matches to show.</p>';
    get("games").innerHTML=rows;
}

function listPage(played)
{
    clubOptions("filter");
    matchList(played,false);
    get("filter").addEventListener("change",function ()
    {
        matchList(played,false);
    });
}

function overview()
{
    showTable(5,false);
    matchList(true,true);
    for(let i=0;i<league.matches.length;i++)
    {
        let m=league.matches[i];
        if(m.h==="")
        {
            get("feature").innerHTML=
                '<div><h2>Next fixture</h2><p>'+dateLabel(m.date)+' at '+m.time+'</p></div>'+
                '<div class="versus">'+clubName(m.home)+'<span>vs</span>'+clubName(m.away)+'</div>'+
                '<a class="btn btn-success" href="scores.html" onclick="choose(\'match\','+i+')">Enter score</a>';
            break;
        }
    }
}

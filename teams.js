function showClubs()
{
    let html="";
    for(let i=0;i<league.clubs.length;i++)
    {
        let total=0;
        for(let player of league.players)
        {
            if(player.club===i)
                total++;
        }
        html+='<a class="card p-3" href="squads.html" onclick="choose(\'club\','+i+')">'+
                clubName(i)+'<span>'+total+' registered</span><b>Manage squad</b></a>';
    }
    get("clubs").innerHTML=html;
}

function setupClubs()
{
    showClubs();
    get("addClub").addEventListener("submit",function (event)
    {
        event.preventDefault();
        let name=get("name").value.trim();
        if(name.length<2)
        {
            message("Enter at least two characters.",true);
            return;
        }
        for(let club of league.clubs)
        {
            if(club.toUpperCase()===name.toUpperCase())
            {
                message("This club is already in the league.",true);
                return;
            }
        }
        league.clubs.push(name);
        if(saveLeague())
        {
            showClubs();
            get("name").value="";
            message(name+" joined the league. Open its squad to add players.",false);
        }
        else
            league.clubs.splice(league.clubs.length-1,1);
    });
}

function numberTaken(club,number,except)
{
    for(let i=0;i<league.players.length;i++)
    {
        let p=league.players[i];
        if(i!==except&&p.club===club&&p.number===number)
            return true;
    }
    return false;
}

function setupRegistration()
{
    clubOptions("club");
    get("register").addEventListener("submit",function (event)
    {
        event.preventDefault();
        let name=get("name").value.trim();
        let club=Number(get("club").value);
        let number=Number(get("number").value);
        if(name.length<2)
        {
            message("Enter at least two characters for the name.",true);
            return;
        }
        for(let p of league.players)
        {
            if(p.name.toUpperCase()===name.toUpperCase())
            {
                message("That name is registered. Add a middle name to distinguish players.",true);
                return;
            }
        }
        if(numberTaken(club,number,-1))
        {
            message("This shirt number is already taken at "+league.clubs[club]+".",true);
            return;
        }
        league.players.push({name: name, club: club, number: number, position: get("position").value});
        if(saveLeague())
        {
            message(name+" registered for "+league.clubs[club]+" with shirt #"+number+".",false);
            get("name").value="";
            get("number").value="";
        }
        else
            league.players.splice(league.players.length-1,1);
    });
}

function playerName(p)
{
    if(p.knownAs&&!p.name.includes(p.knownAs))
        return p.name+" ("+p.knownAs+")";
    return p.name;
}

function profile(p)
{
    return '<div class="person"><b class="shirt">'+p.number+'</b>'+
           '<div><strong>'+safe(playerName(p))+'</strong><small>'+safe(p.position)+'</small></div></div>';
}

function searchText(name)
{
    let accents="ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÑÇ";
    let plain="AAAAAEEEEIIIIOOOOOUUUUNC";
    let text=name.toUpperCase();
    let result="";
    for(let letter of text)
    {
        let index=accents.indexOf(letter);
        if(index===-1)
            result+=letter;
        else
            result+=plain[index];
    }
    return result;
}

const pageSize=12;
let first=0;

function showPlayers()
{
    let search=searchText(get("search").value.trim());
    let filter=get("filter").value;
    let html="";
    let total=0;

    for(let i=0;i<league.players.length;i++)
    {
        let p=league.players[i];
        if(filter!==""&&p.club!==Number(filter))
            continue;
        if(search&&!searchText(playerName(p)).includes(search))
            continue;
        if(total>=first&&total<first+pageSize)
        {
            html+='<a class="card p-3" href="squads.html" onclick="choose(\'player\','+i+')">'+
                    profile(p)+clubName(p.club)+'</a>';
        }
        total++;
    }

    let last=first+pageSize;
    if(last>total)
        last=total;
    get("previous").disabled=first===0;
    get("next").disabled=last===total;
    if(total)
        get("range").textContent=(first+1)+"–"+last+" of "+total;
    else
        get("range").textContent="No players";
    get("players").innerHTML=html||"<p>Try a different name or club.</p>";
}

function restartSearch()
{
    first=0;
    showPlayers();
}

function setupPlayers()
{
    clubOptions("filter");
    showPlayers();
    get("search").addEventListener("input",restartSearch);
    get("filter").addEventListener("change",restartSearch);
    get("previous").addEventListener("click",function ()
    {
        first-=pageSize;
        showPlayers();
    });
    get("next").addEventListener("click",function ()
    {
        first+=pageSize;
        showPlayers();
    });
}

function roster()
{
    let id=Number(get("club").value);
    let html="";
    get("team").innerHTML=clubName(id);
    for(let p of league.players)
    {
        if(p.club===id)
            html+=profile(p);
    }
    get("roster").innerHTML=html||"<p>No players yet. Assign the first one.</p>";
}

function showCurrent()
{
    let p=league.players[get("player").value];
    get("current").textContent="Current club · "+league.clubs[p.club]+" · #"+p.number;
    get("number").value=p.number;
}

function playerOptions()
{
    let source=get("from").value;
    let options="";
    for(let i=0;i<league.players.length;i++)
    {
        let p=league.players[i];
        if(source===""||p.club===Number(source))
        {
            options+='<option value="'+i+'">'+safe(playerName(p))+'</option>';
        }
    }
    get("player").innerHTML=options;
    get("player").disabled=options==="";
    get("assign").disabled=options==="";
    if(options)
        showCurrent();
    else
    {
        get("current").textContent="No players at this club. Choose another current club.";
        get("number").value="";
    }
}

function setupSquads()
{
    clubOptions("club");
    clubOptions("from");
    if(league.club!==undefined)
        get("club").value=league.club;
    let selected=league.players[league.player];
    if(selected)
        get("from").value=selected.club;
    playerOptions();
    if(selected)
    {
        get("player").value=league.player;
        showCurrent();
    }
    roster();
    get("from").addEventListener("change",playerOptions);
    get("club").addEventListener("change",roster);
    get("player").addEventListener("change",showCurrent);
    get("move").addEventListener("submit",function (event)
    {
        event.preventDefault();
        if(get("player").value==="")
            return;
        let id=Number(get("player").value);
        let p=league.players[id];
        let club=Number(get("club").value);
        let number=Number(get("number").value);
        if(numberTaken(club,number,id))
        {
            message("Shirt number taken. Pick another number.",true);
            return;
        }
        let oldClub=p.club;
        let oldNumber=p.number;
        p.club=club;
        p.number=number;
        league.club=club;
        league.player=id;
        if(saveLeague())
        {
            get("from").value=club;
            playerOptions();
            get("player").value=id;
            showCurrent();
            roster();
            message(p.name+" now plays for "+league.clubs[club]+" as #"+number+".",false);
        }
        else
        {
            p.club=oldClub;
            p.number=oldNumber;
        }
    });
}

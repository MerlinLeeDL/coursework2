function get(id) 
{
    return document.getElementById(id);
}

function message(text, error) 
{
    get("message").textContent=text;
    get("message").classList.toggle("alert",text!=="");
    get("message").classList.toggle("alert-success",text!==""&&!error);
    get("message").classList.toggle("alert-danger",error);
}

const leagueKey="ligaDesk2026Clubs";
const selectionKey="ligaDeskNext";
let lastSaved=null;

function loadLeague() 
{
    try 
    {
        lastSaved=localStorage.getItem(leagueKey);
        if(lastSaved)
            return JSON.parse(lastSaved);
    } 
    catch (error) 
    {
        message("Cannot read saved data. Showing the sample league.",true);
    }
    return sample;
}

let league=loadLeague();
readSelection();

function saveLeague() 
{
    try 
    {
        if(localStorage.getItem(leagueKey)!==lastSaved) 
        {
            message("League data changed in another tab. Reload this page and try again.",true);
            return false;
        }
        const updated=JSON.stringify(league);
        localStorage.setItem(leagueKey,updated);
        lastSaved=updated;
        return true;
    } 
    catch (error) 
    {
        message("Save failed. Allow site storage and reload before trying again.",true);
        return false;
    }
}

function safe(name) 
{
    let span=document.createElement("span");
    span.textContent=name;
    return span.innerHTML;
}

function badge(id) 
{
    let label=initials[id];
    if(id>=initials.length) 
        label=league.clubs[id].slice(0,3).toUpperCase();
    return '<span class="badge" aria-hidden="true">'+safe(label)+'</span>';
}

function clubName(id,home) 
{
    let style="club";
    if(home) 
        style="club host";
    return '<span class="'+style+'">'+badge(id)+safe(league.clubs[id])+'</span>';
}

function clubOptions(id) 
{
    for(let i=0;i<league.clubs.length;i++) 
    {
        get(id).innerHTML+='<option value="'+i+'">'+safe(league.clubs[i])+'</option>';
    }
}

function dateLabel(date) 
{
    const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    let parts=date.split("-");
    return parts[2]+" "+months[Number(parts[1])-1]+" "+parts[0];
}

function choose(key,index) 
{
    try 
    {
        let selection={key: key, index: index};
        if(key==="match") 
            selection.game=league.matches[index];
        sessionStorage.setItem(selectionKey, JSON.stringify(selection));
    } 
    catch (error) 
    {
        message("Cannot remember the selection. Allow site storage.",true);
    }
}

function readSelection() 
{
    try 
    {
        const saved=sessionStorage.getItem(selectionKey);
        if(!saved) 
            return;
        sessionStorage.removeItem(selectionKey);
        const {key,index,game}=JSON.parse(saved);
        if(key==="player"&&league.players[index]) 
        {
            league.player=index;
            league.club=league.players[index].club;
        } 
        else if(key==="club"&&league.clubs[index]!==undefined) 
        {
            league.club = index;
            league.player = -1;
        } 
        else if(key==="match") 
        {
            // Another tab may have inserted an earlier fixture.
            const id=league.matches.findIndex(m =>
                m.home===game.home&&m.away===game.away&&
                m.date===game.date&&m.time===game.time);
            if(id>=0) 
                league.match=id;
            else 
                message("This match is no longer available. Check the selected match.",true);
        }
    } 
    catch(error) 
    {
        message("Could not load the selection. Please select again.",true);
    }
}

get("menu").addEventListener("click",function () 
{
    get("links").classList.toggle("open");
    get("menu").setAttribute("aria-expanded",get("links").classList.contains("open"));
});

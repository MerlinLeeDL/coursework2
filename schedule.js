clubOptions("home");
clubOptions("away");
get("away").value="1";

get("schedule").addEventListener("submit",function (event)
{
    event.preventDefault();
    let home=Number(get("home").value);
    let away=Number(get("away").value);
    let date=get("date").value;
    let time=get("time").value;
    if(home===away)
    {
        message("Choose two different clubs.",true);
        return;
    }

    let games=league.matches;
    let place=games.length;
    for(let i=0;i<games.length;i++)
    {
        let m=games[i];
        let busy=m.home===home||m.away===home||m.home===away||m.away===away;
        if(m.date===date&&busy)
        {
            message("A selected club already plays on this date. Choose another day.",true);
            return;
        }
        if(place===games.length&&m.date+m.time>date+time)
            place=i;
    }
    let game={home: home, away: away, date: date, time: time, h: "", a: ""};
    games.splice(place,0,game);
    league.match=place;
    if(saveLeague())
    {
        message("Scheduled "+league.clubs[home]+" v "+league.clubs[away]+
                " for "+dateLabel(date)+" at "+time+".",false);
    }
    else
        games.splice(place,1);
});

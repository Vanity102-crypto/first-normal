r("$('bRe').onclick = $('bTry').onclick = () => begin(world, { drift });","$('bRe').onclick = $('bTry').onclick = () => begin(world, { drift, daily: !!daily }); $('bDay').onclick = () => begin(today().w, { daily: true });")
r("$('bAgain').onclick = () => begin(0);","$('bAgain').onclick = () => daily ? begin(world, { daily: true }) : begin(0);")

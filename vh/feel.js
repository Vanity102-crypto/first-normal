/* how they feel. fifteen each, in their own words, and none of them knows what it is */
const FEEL=Object.fromEntries(Object.entries({
cold:`Everything tastes like cardboard.
My head is full of something.
I can only breathe on one side.
I sound like somebody else.
I am fine. I am mostly fine.
There is a tickle that will not leave.
My face feels heavy.
I want soup and I want to be left alone.
Everything is a little far away.
I feel like a wet sock.
I keep almost sneezing.
My nose is tired of me.
I feel like staying in, that is all.
I woke up with my mouth open and it was awful.
I feel leaky.`,
hiccups:`I feel silly.
It was funny for about an hour.
Something in me keeps jumping.
I cannot finish a sent
I feel like I am waiting for it.
My chest has its own ideas.
I am embarrassed, mostly.
It stopped. No it did not.
I ate too fast and now this.
I feel like a clock that is wrong.
It gets worse when I laugh.
I am scared to drink anything.
Everybody keeps trying to scare me.
I feel it coming right before it comes.
I am sore from something so small.`,
flu:`It hit me all at once.
My hair hurts.
I am freezing. Now I am burning. Now I am freezing.
I slept all day and I feel worse.
Even my eyes ache.
I feel like I got run over, politely.
I felt great at lunch.
This feels like last year, but not exactly.
My bones are tired.
I could not lift a spoon.
The blanket is too heavy and I need another one.
I do not feel like myself. I feel like a copy.
Everything aches, even the small things.
I want my mom. I am forty.
I feel like everybody has this.`,
migraine:`Please turn that off.
The sun is too loud.
It only hurts on one side.
There are zigzags on you.
I feel every step you take.
I can smell the hallway from here.
It beats when my heart beats.
I want a dark room and nobody in it.
There is a hole in the middle of what I see.
I knew an hour ago that this was coming.
Your shirt is hurting me.
The floor is cold and that helps.
I feel sick when I look at a screen.
The lights all have edges.
Can you whisper. Lower than that.`,
vertigo:`I feel like I just got off a boat.
The bed keeps tipping.
I do not trust the floor.
I was fine until I rolled over.
The room is going around and I am not.
I feel like I am falling, sitting down.
Do not make me look up.
I would like to hold on to something.
Everything slides to the left.
I feel like something came loose.
It lasts a minute. It is a long minute.
I am walking straight. The hall is not.
My stomach thinks we are moving.
Which way is down?
If I hold very still it almost stops.`,
malaria:`I feel great today. That is what scares me.
It always comes back.
I am shaking so hard the bed moves.
I am soaked and I am freezing.
I was fine on Monday.
I can feel what time it is.
I have about three good hours left.
It feels like the same day again.
First I am cold. Then I am hot. Then I am tired.
My teeth will not stop.
I feel like I brought something home with me.
Tomorrow is a bad day. I already know.
It goes away just long enough.
I feel like I am on a schedule.
Something small got me. I barely felt it.`,
gout:`Even the sheet hurts.
I feel broken glass in there.
It is one tiny spot and it is all I think about.
Please do not bump the bed.
I went to sleep fine and woke up furious.
It feels like it is on fire, but only there.
I would like a bigger chair.
It was such a good dinner.
I can feel you walking over here.
It hurts to be looked at.
I feel important and terrible.
The stairs took me an hour.
Socks are out of the question.
It throbs like it is mad at me.
I feel like I deserve this a little.`,
tetanus:`I cannot relax. Any of it.
Everything is tight.
My jaw is sore and I was not chewing.
I feel like I am made of wire.
I am not smiling. I know what it looks like.
It was just a small cut.
I feel pulled from both ends.
Every loud noise goes right through me.
I cannot bend down to show you.
My neck will not turn.
I feel like a door that is stuck.
It is hard to swallow.
My back wants to go the other way.
I am talking as well as I can.
I feel like I am rusting.`,
rabies:`I feel fine. I just thought I should ask.
It tingles, and there is nothing there.
I feel like something is on its way.
I do not even have a mark.
I feel silly for coming in.
It seemed friendly.
I woke up and it was in the room.
My arm feels strange. Only a little.
I feel like I should not wait on this.
It was only trying to get out.
Nothing hurts yet.
I am nervous and I do not know why.
I feel like I am counting days.
I keep thinking about it.
Everybody told me it was probably nothing.`,
ffi:`I have not been tired in weeks. I am so tired.
I forgot how to do it.
It is three in the morning in here all day.
I feel like I am standing behind myself.
I know every sound this building makes.
I close my eyes and nothing happens.
I have started to dream standing up.
I feel like the night never got finished.
My father felt like this.
Nothing helps. I stopped asking.
I am hot and I have not moved.
Everything looks like it is under water.
I just want some company until morning.
My eyes feel very small.
I have seen every sunrise lately.`,
tooth:`It has its own heartbeat.
I can only chew on one side.
It wakes up when I lie down.
Cold air gets it.
I feel it all the way up in my ear.
It is a small thing with a big opinion.
My face feels lopsided.
I keep poking it. I know.
Ice is out of the question.
I feel like I should have called sooner.
Every beat is worse than the last one.
I would take it out myself.
Something sweet set it off.
It is dull and then it is not dull.
I cannot stop holding my cheek.`,
clam:`I do not want to talk about lunch.
I feel fine. Give me a minute. No.
My stomach is making plans.
I was fine on the drive home.
Something in me wants out.
I feel cold and sweaty and sorry.
It smelled okay. I want that written down.
Nothing is happening. I do not like it.
I feel green.
Please do not say the word mayonnaise.
It comes in waves and I am at the beach.
I would like to stay near a door.
I feel betrayed by a sandwich.
It is quiet now. It was quiet before, too.
I will never eat there again.`,
pink:`It feels like sand.
I woke up and one was stuck shut.
First it was the one. Now it is the other.
I have to rub it. I know I am not supposed to.
I am not crying. It just looks like it.
Everything is a little blurry and a little warm.
It itches where I cannot scratch.
I feel like people are staring.
The light is not nice to me.
I feel gritty.
It burns, but only when I am awake.
There is something in there. There is nothing in there.
I feel bad for whoever had this towel next.
Whatever one does, the other one does.
I feel crusty. Sorry.`,
worm:`I am hungry again.
I ate for two and I still feel empty.
I do not feel alone in here.
Something moved. It was not me.
I feel like dinner is not going to me.
I have felt a little off for years.
It feels longer than it was.
I am tired and I eat all day.
I feel like I have a roommate.
There is more of it than there used to be.
It tickles on the inside.
I like it rare. Why do you ask?
I feel full and hungry at the same time.
We feel fine.
It started so small I never noticed.`,
plague:`I feel hot and very old.
There is a lump and it is new.
Something bit me and I cannot find it.
I itch and then I ache.
I feel like this has happened before.
My arm hurts up where it starts.
I got sick faster than I could sit down.
I feel like people used to run from this.
Your mask is making me nervous.
I was only camping.
It keeps moving around on me.
I feel like ringing a bell.
Everything is swollen and nothing got hit.
I thought nobody got this anymore.
I feel like I should be outside of a wall.`,
hay:`I feel like I am about to. I am always about to.
I love it outside. It does not love me.
My eyes itch on the inside.
Almost. No. Almost.
The whole top of my head is itchy.
I feel fine in the winter.
Somebody mowed. I can tell.
I feel stuffed with something yellow.
I am crying at a tree.
It never comes when I want it to.
I feel attacked by a nice day.
My throat has a feather in it.
I have been holding one in since the bus.
I feel puffy.
Sorry in advance.`,
pox:`I must not scratch. I must not scratch.
Just one. Then I will stop.
I feel spotty.
It itches more when you say it.
I feel like a map.
My mom put socks on my hands.
There is a new one. There is another new one.
Every shirt is the wrong shirt.
It was better until I touched it.
I feel like everybody is counting them.
I got it from the kid next to me.
I want to roll on the carpet.
If I leave it alone it is okay. I cannot leave it alone.
I feel like there is one under my hat.
I had one good minute and I ruined it.`,
throat:`I feel like I swallowed sand.
It hurts to s
I sang all night and it was worth it.
I feel far away from my own mouth.
I have so much to sa
Nobody can hear me and I am right here.
I feel like a door that needs oil.
It is only air coming out.
I am yelling. This is me yelling.
I would explain it but
Something is sitting in there.
I feel like a radio between stations.
My neck is tired from the inside.
I sound like my grandfather.
Please do not ask me to say that ag`}).map(([k,v])=>[k,v.split('\n').map(s=>s.trim())]));

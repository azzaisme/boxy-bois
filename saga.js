import {radio as rescue} from './interface.js'

// Each transmission belongs to a point in the journey. Routes can shuffle
// districts, so the story follows what the crew does while Seven fights.
const book=[
 ['Last Shift','Bring Pip home','The Foreman has sent the night shift to the furnace. Pip is on the line.','Pip is safe. The brothers hang their star above a workshop open to every bot in the yard.'],
 ['The Bell in the Box','Trace the tram signal','On opening day a parcel washes up at the shop. Pip fixes the bell inside. Something answers from under the sea.','Five hundred workers are asleep on the sunken tram line. Their batteries have one tide left.'],
 ['Low Water','Restart the pumps','The harbor pumps went quiet years ago. Seven must clear the line while Pip rewires them from the shop.','For the first time in years the rails are dry. Someone is driving a tram down there.'],
 ['No Passengers','Stop the runaway tram','An armored driver called Rook is towing the sleeping cars deeper into the flood. Catch her before the tide turns.','Rook was moving the sleepers out of range of a demolition charge. Her little sister June is aboard.'],
 ['The Quiet Car','Locate the buried car','One car is missing. Its passengers have enough power to ring a bell once. Pip needs every station listening.','The missing car is under the old lift bridge. Its passengers have been holding up the deck.'],
 ['Weight Limit','Brace the broken bridge','The bridge will come down the moment the car moves. The workshop crew brings every jack in the yard.','The last car rolls free. The bridge holds on a hundred borrowed shoulders.'],
 ['Morning Service','Bring the sleepers ashore','Rook has a train full of sleeping workers. Seven must clear a path to the surface before the sea comes back.','The workers wake up in the shop. June looks straight at Rook and asks for the name of her driver.'],
 ['Fare Due','Seize the harbor ledger','Every passenger has a blank spot where someone they loved used to be. The Harbor Master holds the receipts.','The city took their memories as payment for rescue. A freight stamp points to the mountains.'],
 ['Snow Line','Follow the freight cable','A cable runs from the drowned line into the clouds. Seven follows it uphill with a spool of wire from June.','The cable ends at a library carved into the ice. Its shelves hold the memories of entire towns.'],
 ['On Loan','Get a reader card','The library lends memories back by the minute. June wants to know what the city took before she decides what to do.','A single borrowed minute shows June a kitchen, a blue cup and someone laughing just outside the frame.'],
 ['Even Trade','Interrupt the exchange','Rook has signed away her own memories to buy back her sister’s. Seven has until the ink freezes to stop the deal.','June tears up the contract. She wants a chance to know Rook tomorrow, too.'],
 ['The Night Desk','Open the private stacks','The crew needs a way past the library gates. Pip finds a return slot just wide enough for a toolbox.','Beyond the gates the shelves hum with stolen voices. Every shelf has a lock on the inside.'],
 ['The Blue Cup','Find June’s recording','June wants to hear the rest of that morning in the kitchen. The choice of how much to remember is hers.','June chooses the whole morning, even the argument. Her recording is sealed in the Curator’s vault.'],
 ['Spring Thaw','Free the frozen librarians','The locks belong to librarians frozen into their chairs. Seven needs to bring the heaters online without melting the stacks.','The librarians stand up for the first time in a century. They know the way to the vault.'],
 ['The Return Slot','Break the Curator’s seal','The Curator is shipping the collection to a machine in orbit. Bring the recordings back before the last carrier leaves.','June remembers Rook. But the vault held copies. High above the yard, the Loom can still take it all away.'],
 ['Up Freight','Reach the orbital city','Pip puts a sign on the shop door and climbs aboard the freight rocket. This time the brothers are going together.','The city hangs by golden threads. Every thread runs down to a worker on the ground.'],
 ['Borrowed Sun','Keep the gardens alive','The orbital gardens heat the towns below. Cutting the threads too soon would leave the mountain villages in darkness.','The gardens run on sunlight again. A golden thread tightens around Rook’s wrist.'],
 ['Hands Off','Free Rook from the link','The Auditor is driving Rook’s armor by remote. Break the receivers before the machine makes her hurt her crew.','Rook opens her own hand. In it lies the Auditor’s private seal.'],
 ['Roll Call','Put the ledger on the air','The council says every worker agreed to the deductions. June brings the harbor ledger and asks to read the signatures.','Every signature is the same. The Auditor signed for every worker in the city.'],
 ['Free Fall','Stabilize the city','The Auditor shuts down the engines beneath the council chamber. The old night shift knows how to start them by hand.','The city holds its orbit. One by one the council lights turn toward the yard.'],
 ['The Last Thread','Disconnect the override','The crew has one chance to release the workers from remote control. Pip must untie the first thread by hand.','Every worker can move freely. Only the stolen memories are still inside the Loom.'],
 ['What We Keep','Face the Auditor','The Auditor has locked the Loom from inside. Break the seal and decide what happens to a century of stolen memories.','The Auditor goes silent. Four switches light up under Seven’s hand.']
]
export const endings=[
 {title:'Return to Sender',brief:'Send every memory back to its owner at once. The only copies will live in the workers themselves.',close:'The city rings with names. On the first morning back, a stranger comes to the shop and remembers building its door.'},
 {title:'A Clean Break',brief:'Destroy the Loom and its remaining records. Nobody can take another memory. Some will be lost forever.',close:'The threads turn to falling stars. June paints a fresh blue cup. Underneath, she writes today’s date.'},
 {title:'The Open Library',brief:'Let the workers run the archive. Each owner can choose what to reclaim, keep sealed or erase.',close:'The library opens beside the shop. The first reader stays all day. The second hands back an unopened book.'},
 {title:'The Long Voyage',brief:'Send the Loom beyond the city with a volunteer crew. They will seek the owners of the unclaimed memories.',close:'Rook rings the bell for departure. Months later, from a star the brothers cannot see, the workshop hears two taps.'}
]
export const saga=book.map(([title,objective,brief,close],i)=>({title,objective,brief,close,radio:rescue}))
// Five exchanges per run. The last line of each plays as a guardian appears.
const transmissions=[null,
`P First customer! No return address.
S What did they pay you?
P Two washers. Good washers.
S Ring it again. Listen after the echo.
P That’s a reply!
S Somebody knows our knock.
P Half the yard does now.
S Can you tell where it’s coming from?
P Let me try the old timetable.
P Stay on this frequency.
P One bell means doors closing.
S Two means there’s someone aboard?
P Two means the driver needs help.
S That’s a very old timetable, Pip.
P Still works.
S I can see tracks under the water.
P The last train left during the flood.
S The board says it never arrived.
P Seven, I’m getting battery readings.
S How many?
P My meter only goes up to fifty.
S Turn the little brass knob.
P Oh. Oh, Seven.
S Keep counting. I’ll open the line.
P One more gate!`,
`P I found the pump manual.
S Good. Which way do I turn the wheel?
P The bottom half is a little damp.
S How damp?
P There’s a crab in it.
C We remember these pumps.
C One of us built the lower gate.
S Can you talk my brother through it?
C We’re already on his bench.
P Make room for the crab.
P First pump turning!
S I see bubbles at the seams.
C That’s air leaving the tunnels.
S The sleepers don’t need air.
C Their brakes need dry rails.
S We’re down to ankle depth.
P You don’t have ankles.
S Then why are my socks wet?
P You found my spare polishing rags!
C Keep those intakes clear.
P There’s a headlamp moving.
S Reflection from my visor?
P It’s coming the other way.
S There shouldn’t be anybody driving.
R Get off my line.`,
`R This track is closed.
S Five hundred passengers say otherwise.
R They’re asleep. Keep it that way.
P I don’t like her.
R You left the channel open, kid.
P She’s moving the cars inland.
S The whole line slopes down that way.
R The grade’s one in thirty. I know.
S Stop the train. We can help.
R You’ve done plenty.
P I found her license. Driver Rook.
S Rook, who sent you down here?
R My sister missed her stop.
S Which car?
R All of them ride together.
P There’s a ticking over her signal.
S Wheel bearing?
P Too regular. Even when she brakes.
R Stay away from the red boxes!
P Seven, those are charges.
S We need to get those cars uncoupled.
R Touch a coupling and you answer to me.
P I can disable the timer from here!
S I’ll buy you a minute.
R Last warning, yard boy.`,
`P Timers are dead. Nobody move the boxes.
R You did that with a shop radio?
P And a bent spoon.
S Is everybody accounted for?
R We’re short one car.
R Number nine. Quiet carriage.
S Can they hear us?
R Their receiver’s out. Bell still works.
P I can listen through the rails.
R You’d need ears at every stop.
C Did somebody ask for ears?
P Crew, put a wrench to the platform.
C Other end to the microphone?
P You’ve done this before!
C We used to listen for payday.
P Everybody hold still.
S I’m a bit busy.
R I’ll filter out his motor.
P There. One clear note.
R That’s nine all right.
S Which direction?
P It reached both banks at once.
R Halfway across. Under the river.
S There’s nothing there but the bridge.
P Look under the deck.`,
`R Nine’s roof is buckling.
S Nobody pull until the bridge is braced.
P The shop has one decent jack.
S I need about a hundred.
P Let me make some calls.
C First truck coming through.
R Those jacks are for bicycles.
C You got a better offer?
R No. Thank you.
C Another truck behind us.
P Somebody brought a piano lift.
S That’ll do. Slide it under the hinge.
R You always get this kind of turnout?
S We fixed a lot of bicycles.
P Left side lifting!
R Easy. Hear that creak?
C We can hold the weight.
R The old hinges can’t take the twist.
P Raise both sides on my count.
S Let Pip set the pace.
P One, two. One, two.
R There’s daylight over the roof!
C Our batteries are getting warm.
S Hold for one more pass.
R Nine, release brakes!`,
`R All cars coupled. I’ll take it slow.
P Beds ready. Well, workbenches.
S Save one for the driver.
R I sleep in the cab.
P That ends today.
S Tell me about your sister.
R June? She paints signs for the line.
P The ones with the little birds?
R She hides a bird on every sign.
S I’ll keep an eye out.
P Found three on the timetable.
R There’s a fourth under the fold.
P How’d you find that one?
R She wanted to see if I was looking.
P You were.
R Crossing the high water mark.
C Tow cables ready on the bank.
S First car’s out. Watch the step.
P The little welder has blankets.
C Send us the next car.
R June’s light is coming on.
P Give her a second. Bright in here.
S How’s she doing?
R She’s looking right at me.
J Excuse me…`,
`J Rook, did you bring us all this way?
R We’ve come farther together.
J Sorry. Have we met?
R Lots of times. I kept your seat.
J That was kind of you.
P It’s not just June.
C Our cook forgot his oldest friend.
S Anything wrong with their circuits?
P Clean cuts. Exactly the same size.
S Somebody did this on purpose.
J I remember painting a ticket booth.
J There’s a drawer under the window.
R I’ve got the drawer open.
P Read me the stamp.
R Emergency fares collected.
S We paid to rescue ourselves?
P They charged by the mile.
J I haven’t got any money.
S That’s why they took something else.
R I want that ledger.
H Payment was entirely voluntary.
R They were asleep!
H Next of kin may file an appeal.
J Driver, I think that means you.
R Seven, get the book.`,
`J I wound the wire myself.
S Three miles of it?
J Four. You might get lost.
P He will.
S Fair enough.
P Shop radio fading. Switch to wire.
S Testing. Can you hear me?
J You’re very loud.
S Sorry.
J Stay loud. It’s nice.
S Something’s humming up here.
R Freight carriers. Count the wheels.
S Six on each side.
R Heavy cargo. Any markings?
S Names. Thousands of them.
J Is mine there?
S I see a J. It’s under the frost.
P Warm the glass with your motor.
S June, sign painter. Transit division.
J That’s me.
R Where are the carriers going?
S Straight into the mountain.
P You’ve got ten feet of wire left.
J Tie it to the handrail.
S I can see the doors!`,
`S They’ve got a desk for visitors.
P Ask if they have a bathroom.
S We don’t need one.
P I want to know if they have visitors.
S The guest book is empty.
K Welcome. Present your reader card.
J Can I get one in my own name?
K Certainly. Proof of identity?
J That’s what I came to get.
P I hate this place.
R I have her old transit pass.
J Oh. That’s a terrible picture.
R You’d just bitten a lemon.
J Why would I do that?
R You liked the color.
K Application received.
S How long does approval take?
K Current wait, sixty winters.
P Try the express slot.
K Priority processing available.
R I’ll cover the fee.
J Wait. What fee?
R First minute’s free, June.
P I can see a picture coming through.
J That’s my kitchen.`,
`J There’s a second chair by the stove.
S Was anybody sitting in it?
J I heard somebody laughing.
P Rook’s gone quiet.
J Where did she go?
K Exchange applicant present.
S Rook, what are you doing?
R They only need the matching years.
J You said the minute was free!
R It was.
R I know the route by heart.
R I can still drive without the rest.
J Would you know where to come home?
R You could tell me.
J I shouldn’t have to.
P The ink sets when it freezes.
S How do I keep it warm?
P Keep the motor running. Get close.
R Don’t make this harder.
S June asked me to.
J Driver, I’d like to get off.
R What?
J You stop when somebody asks you to.
R I’m sorry. I have to do this.
J Seven, please stop her.`,
`P I found a way in.
S Is it big enough for me?
P Depends. Can you take your head off?
S Find another way.
P Toolbox it is.
P I packed a camera and two little legs.
S How’s it doing?
P Learning stairs.
J Give it a name. It helps.
P All right, Boots. Up you go.
P Boots made it past the desk.
K Unattended luggage will be emptied.
S Can you distract the clerk?
J I’ve got a question about my bill.
P That should buy us a year.
P I can see the latch.
S Can Boots reach it?
P He’s standing on his toes.
R Throw a wrench over the handle.
P He is a wrench!
P Door’s open!
S The stacks go down for miles.
J Can you hear people talking?
S Every shelf is whispering.
P Bring Boots back, okay?`,
`S Boots is riding on my shoulder.
P Tell him he’s earned a raise.
J I can hear that laugh again.
R We used to share a kettle.
J Did I make you tea?
R You made a terrible racket.
J That sounds more like me.
S I found the kitchen shelf.
P Any dates on the spines?
J Look for the first snow.
R That was the morning we argued.
J What did we argue about?
R You wanted to take a job at sea.
J Did I go?
R You took the last tram.
P There are two versions here.
S One says pleasant moments only.
R You don’t owe me the hard parts.
J I want to hear myself speak.
S Then we take the whole thing.
K Complete editions require a vault key.
P That shelf is only a catalog.
J I’ve waited this long.
S We’ll get you the original.
J Even the argument.`,
`S There’s a hand behind the glass.
P A recording?
S It’s wiping frost off the inside.
J Somebody’s still in there.
S I count a whole row.
K Library staff are on winter leave.
R When does winter end?
K At the discretion of management.
P I found the heating controls.
S Let’s make it spring.
P Low heat first. Glass can crack.
C We’ve got heaters from the old line.
R Keep the warm air near their feet.
S One of them is tapping.
P I know that knock!
L Is the reading room still open?
S For about a hundred years straight.
L I should take my break.
J You absolutely should.
L After I find my keys.
P Somebody’s turning the heat back down.
L The Curator keeps a master dial.
S Can you get us to the vault?
L I can do better. I can open it.
S Keep those heaters going!`,
`L Last shipment leaves at the hour.
S Where’s it going?
L Upstairs.
P There’s no upstairs on the plans.
L Quite a long way upstairs.
J That blue cup has a bird on it.
R A wren. You painted it for me.
J I want to remember doing that.
S We’re almost there.
K Shipping takes precedence.
P Carrier’s getting ready to leave.
L Pull the cord for an overdue return.
S Which cord?
L The one with the teeth marks.
P Sounds like a fun job.
L The vault is open. Hold out your hand.
J It’s warm.
R June?
J You burnt the toast. Both sides.
R You said you liked it that way.
J Rook, I missed you.
K Local copies restored. Originals in orbit.
S You can take them away again?
K Whenever the Auditor wishes.
P Then we’re going upstairs.`,
`P I changed the sign on the shop.
S Back in an hour?
P I said a day. I’m being realistic.
C We’ll water the tools.
S Please don’t.
J Rook and I are on the next carrier.
R First time flying without rails.
P The rocket’s got a bell, see?
R Well. Now I feel better.
S Helmets on.
P The yard looks so small.
S See the star over the shop?
P I can see the light from it.
J That’s every shop on the block.
C We left them on for you.
P Something brushed my antenna.
S Looks like wire. Gold wire.
R We’re flying through a whole net.
J Those threads run into the houses.
P One just followed me in.
A Welcome back to work, unit 07.
S I quit.
A Your notice is still being processed.
P Can we get that in writing?
S Open the landing gate.`,
`J I can see trees up here.
P Real ones?
J One dropped a pear on my head.
S That’s good enough for me.
R Stay clear of the branches.
P These mirrors point the wrong way.
S They’re aimed at the yard.
J The trees are drawing power from us.
L The heat comes back down the cable.
S What happens if we unplug it?
L Snow in every village by morning.
P There’s a perfectly good sun up here.
R Can you turn the mirrors?
P I can if Seven frees the hinges.
S Call out the angles.
P Left a little. Stop!
J First leaf’s turning green.
R Ground crews, check your thermometers.
C Warm enough to take our coats off.
P Again, for the other side.
R Something’s caught my wrist.
J Hold still. I’ll get a cutter.
R June, get away from me.
A Manual control suspended.
R That wasn’t my hand.`,
`R I can feel the wheel turning.
J Can you let go?
R I’m trying.
P The signal comes in on both sides.
S I’ll aim for the receivers.
A A driver should follow directions.
R I know every road you’ve got.
R I never drove down one by force.
J You’re still driving, Rook.
R Then why can’t I stop?
P Can you move anything at all?
R Left thumb. Just the tip.
J That’s the bell switch.
R I can warn you before I swing.
S I’ll listen for it.
R One ring. Get clear.
P I can jam the signal for a second.
S Save it for the heavy hits.
J Count the little birds, driver.
R One under the fold.
A Stand aside, repair unit.
S You’ve got the wrong workshop.
R Seven, there’s a seal in my hand.
J Bring her back with it.
R Watch for the bell.`,
`P What does that seal open?
R Anything with the city crest.
J Including the council microphone?
R Especially that.
S We’ve got a hearing to attend.
A All labor agreements are on file.
J I brought my copy.
P Look at the bottom corner.
J My signature is very tidy.
R Yours is never tidy.
J I sign with a little bird.
S There’s no bird on this one.
P The cook signed the same way.
C I sign with a thumbprint!
R Lay the pages over each other.
P Every stroke matches.
J Even that little blot of ink.
S Who signed the first page?
A This hearing is adjourned.
J I’m still speaking.
C We’re listening, June.
J Every name in this book is ours.
J Every mark in it belongs to him.
P The council is asking for a vote.
A Power to council withdrawn.`,
`P I think we’re getting heavier.
R The city’s falling out of orbit.
S Can the freight rocket hold it?
R For about as long as a sneeze.
C Good thing you called the night shift.
C Who remembers a hand crank?
S I’ve still got the scars.
P I thought those were racing stripes.
S Those are very expensive racing stripes.
C Find the flywheel.
J The council wants to know how to help.
C Tell them to take their coats off.
R You’re going to put them to work?
C All hands means all hands.
P First engine turning!
S The second one’s seized.
C Oil behind the yellow plate.
S How do you know that?
C We put it there.
P Second engine lit!
R Descent slowing. Keep at it.
J Somebody’s passing cups of tea.
C Save us some.
P The yard’s getting smaller again!
S One more push.`,
`P I found the first thread.
S Anything special about it?
P There’s a knot where somebody fixed it.
S I know that knot.
P So do I.
S We used it on the furnace line.
R Can you undo it?
P I can. I’ll need both hands.
S I’ll keep them off you.
P Stay where I can see you.
A Your brother requires supervision.
S He fixed a railway with a spoon.
P It was a very good spoon.
J The council’s ready to pull their end.
R On Pip’s signal.
P The knot is coming loose.
C My hands just stopped shaking.
L I can leave my desk.
J Rook, try the wheel.
R Turns like butter.
A The archive remains city property.
P He can’t make us move anymore.
S He can still make us forget.
P Then we finish together.
S Pull!`,
`A Final account for unit 07.
S Send it to the shop.
A There is a considerable balance.
P We’ve got two washers.
S Good washers.
A I kept every worker in working order.
J You took my sister from me.
A I preserved every moment.
R You charged her to have them back.
A Storage has a cost.
P Who trusted you with the first one?
A A driver. She feared losing her way.
R Did you ever give it back?
A No one told me when to stop.
J We’re telling you now.
L The owners could keep their own records.
C Or break the thing for good.
J I’d like a choice, like I had.
R Some owners are far beyond the city.
P Four switches, Seven.
S What if I choose wrong?
P We’ll be here tomorrow to help.
A Who will remember me?
S I will.
P Two taps, big brother.`
]
const speakers={P:'Pip',S:'Seven',C:'Crew',R:'Rook',J:'June',H:'Harbor Master',K:'Curator',L:'Librarian',A:'Auditor'}
for(let i=1;i<transmissions.length;i++){
 saga[i].radio=transmissions[i].split('\n').map(row=>[speakers[row[0]],row.slice(2)])
}

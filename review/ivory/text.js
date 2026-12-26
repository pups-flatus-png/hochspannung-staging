/* What each proposal is, how to try it and what it costs: [title, idea, try, trade-off] */
export const LINES = { A: 'one stone shelf runs through the whole game', B: 'every phase is a drawer with fitted recesses', C: 'one stone disc turns to the next task', D: 'everything is a card that can be turned over', E: 'the pieces light themselves in a dark room' };
export const REC = { start: 'A', order: 'A', auction: 'A', fuel: 'B', build: 'A', power: 'E', final: 'E', moves: 'A' };
export const TEXT = {
  start: {
    A: ['Stepping forward', 'Six companies stand on the upper step. Those who play come down to the front, beside the country you will build on.', 'Tap a company to bring it down or send it back. Then Play.', 'The country is smaller than on a map picker, so choosing between maps needs its own view.'],
    B: ['The set in its case', 'The country and all six companies lie in recesses cut to their shape. An empty recess is a company that sits out.', 'Tap a recess. Tap the metal slide to change the level.', 'Reads as a boxed set rather than a welcome. Quiet for a first screen.'],
    C: ['Round the country', 'The country lies in the middle, the companies take their seats around it as people do around a table.', 'Tap a seat to fill or clear it.', 'With two players the rim looks empty.'],
    D: ['Turn over who plays', 'The title, the country and the companies are cards. A card face down does not play.', 'Tap a company card to turn it over. The red tablet starts the game.', 'The most graphic of the five, with the least depth.'],
    E: ['Lights on', 'The country is dark, only its cities glow. Each company that plays switches on its windows.', 'Tap a building to light it.', 'Company colours are harder to tell apart in the dark.'] },
  order: {
    A: ['The staircase', 'Place in turn order is height. The leader stands on top, the last stands lowest, and the front edge says who goes first at what.', 'Tap Set order and watch the companies change steps.', 'High up looks like winning, though leading is a burden in this game.'],
    B: ['Pieces in one groove', 'The five pieces slide in one groove. Below each lies its largest plant, which decides a tie.', 'Tap Set order. The company that moves up is lifted over the other.', 'Clear and calm, but less of a moment.'],
    C: ['Five seats', 'The disc is cut in five. Whoever sits nearest to you goes first, then on around the disc.', 'Tap Set order. The hand goes round once and everybody moves.', 'First and last sit side by side, so the reverse order for fuel and building needs the words.'],
    D: ['Cards in a row', 'One card per company: its building as tall as its cities, and its largest plant beneath. The row sorts itself.', 'Tap Set order. The cards lift over each other.', 'Shows the most facts, and is the busiest.'],
    E: ['The skyline', 'Every city a company owns is a lit floor. The order can be read from the skyline alone.', 'Tap Set order.', 'A tie cannot be seen in the skyline, only in the text.'] },
  auction: {
    A: ['Shelf with draw pile', 'The shelf you know, now with the rivals. They stand on the front edge, the highest bidder grows a floor, whoever is out goes flat.', 'Tap a plant, set your bid with plus and minus, then Bid.', 'The rail carries all the figures, so your eye moves between plant and rail.'],
    B: ['Bays and slider', 'Plants lie in fitted bays with the draw pile in its own. The bid is a slider that ends at your cash.', 'Tap a plant, then drag the slider or use plus and minus.', 'Seen from above, the plants lose some of their silhouette.'],
    C: ['The market wheel', 'All eight plants stand on the rim around the draw pile. The one you consider comes to the front.', 'Swipe left or right, or tap a plant.', 'Next plants stand at the back and are partly covered.'],
    D: ['Card becomes plant', 'Plants are flat cards with number, fuel and cities. The one you choose rises out of its card. A rival who is out is turned over.', 'Tap a card, then use the tablets in front.', 'Only one plant is a model at a time.'],
    E: ['One plant in the light', 'The plant on offer stands large and lit, its neighbours wait in half-light, and your bid is the largest figure on the screen.', 'Swipe or tap a neighbour, then Bid.', 'Comparing four plants takes swiping.'] },
  fuel: {
    A: ['Store and plants', 'Four stores on the upper step, each with its next price. A tap sends one unit down into the plant that needs it.', 'Tap a store to add, tap a unit in a plant to give it back.', 'You see the next price only, not how it will climb.'],
    B: ['The console', 'The fuel desk you liked, inside its drawer: a groove and a fader for each fuel, prices engraved below, your plants large behind.', 'Tap a unit to buy up to it. The card beside it has plus and minus.', 'The most precise of the five, and the least playful.'],
    C: ['The record', 'Four fuels lie in four grooves. The angle is the price, cheap on the left, dear on the right, the same for every fuel.', 'Tap a unit to buy up to it.', 'Uranium has its own price steps, shown by its tag.'],
    D: ['Eight price cards', 'One card for each price from 1 to 8, with every unit sold at that price on it. Uranium has its own card.', 'Tap a unit to buy up to it.', 'Fuels are mixed on a card, so stock per fuel takes a second look.'],
    E: ['Stacks that sink', 'Each fuel is a stack. As it sinks its price rises, so a low stack is a dear one.', 'Tap a stack or its price.', 'The price steps to come are not shown.'] },
  build: {
    A: ['The country on the shelf', 'The country lies on the shelf, your plants stand beside it and show what you can supply. Price tags stand on every city in reach.', 'Tap a price to see line and building in white. Tap again to build.', 'The plants take a quarter of the width from the map.'],
    B: ['Country and pieces', 'The country lies in its recess. Beside it are your remaining buildings and your cash as coins. The card lists the cheapest cities.', 'Choose in the list or on the map.', 'The map is the smallest of the five.'],
    C: ['Ring of cash', 'Your cash is a ring around the country, one piece for each euro. The price of a choice turns amber before you pay it.', 'Tap a price and watch the ring.', 'Beautiful with 50 euros, fine-grained with 150.'],
    D: ['Eight site cards', 'The eight cheapest cities lie beside the map as cards. A card and its city light up together.', 'Tap a card, tap it again to build.', 'Dearer cities are only on the map.'],
    E: ['The dark country', 'Only your network is bright. What you add joins the light, and the rivals stay in half-light.', 'Tap a price, then Build.', 'Region colours fade. Reading rivals takes longer.'] },
  power: {
    A: ['Plants beside the map', 'Your plants stand beside the country, as they did while you built. Fuel burns away, then city after city lights and the coins grow.', 'Tap the plants to run, then Power up.', 'Four or five plants need a tighter arrangement.'],
    B: ['Switches and lamps', 'A real switch for every plant, a lamp for every city, and a tray that fills with coins.', 'Tap a plant or its switch, then Power up.', 'You see how many cities are lit, not which.'],
    C: ['Income on the rim', 'Twenty keys around the rim, one for each city. They rise as the light reaches your cities, and show what each one pays.', 'Tap the plants, then Power up.', 'Plants cover the south of the country.'],
    D: ['Pay table in cards', 'The pay table is a row of cards. One turns over for each city you supply.', 'Tap the plants, then Power up.', 'The country is not shown. Payday becomes arithmetic.'],
    E: ['The country lights up', 'A dark room. The plants glow, then the current runs through your network, city by city.', 'Tap the plants, then Power up and wait.', 'Needs its two and a half seconds each round. A tap should skip it.'] },
  final: {
    A: ['The podium', 'Five steps, filled from last to first. A building has one floor for each city supplied.', 'Tap Reveal until the winner stands, or All.', 'Expected, though it suits the shelf.'],
    B: ['The tally', 'One row of pins per company, one pin for each city. The pieces return to their recesses.', 'Tap Reveal.', 'The clearest comparison, and the least festive.'],
    C: ['The winner comes round', 'The disc turns to each company in turn. The last turn brings the winner to the front.', 'Tap Reveal.', 'You see one company well and the others from behind.'],
    D: ['Five cards face down', 'The result lies on the table, face down. You turn the cards over.', 'Tap Reveal. The winner has the yellow card.', 'The most suspense. The network you built does not appear.'],
    E: ['The last skyline', 'One lit floor for each city supplied. The winner’s tower is the brightest thing in the room.', 'Tap Reveal.', 'Same picture as the turn order, on purpose. The two must stay different enough.'] },
  moves: {
    A: ['Along the shelf', 'The camera travels along one stone shelf. Nothing disappears: the last phase stays to the left, the next is already standing to the right.', 'Play all runs a whole round. Next phase shows one move.', 'The order of the phases becomes a place, so jumping back takes a long way.'],
    B: ['Drawer in, drawer out', 'The drawer runs back into the cabinet, the next one comes out towards you.', 'Watch it in slow motion.', 'For a moment you see no game at all.'],
    C: ['One turn of the disc', 'The disc turns once. The old scene sinks into it, the new one rises, as on a revolving stage.', 'Watch it in slow motion.', 'The largest movement of the five. Every round, it may tire.'],
    D: ['The cards turn over', 'Pieces sink into their cards, the cards turn over in a wave, and the next phase is on their backs.', 'Watch it in slow motion.', 'The most to draw. Needs a check on your iPad.'],
    E: ['Light out, light on', 'The room goes dark and the next scene lights up. The shortest and calmest change.', 'Watch it in slow motion.', 'It does not explain how the phases belong together.'] } };

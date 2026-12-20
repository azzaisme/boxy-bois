// Mission descriptions appear in route selection, radio prompts and pause.
export const jobs={
 rescue:['Jailbreak','Touch the cyan cages to release the trapped crew.'],
 relay:['Cold start','Stay inside each cyan ring until the relay lights.'],
 escort:['Last train','Stay near the crew cart to guide it along the tracks.'],
 cells:['Power cut','Collect each battery and deliver it to the central socket.'],
 hunt:['Intercept','Hunt the gold-marked guards for their access keys.'],
 salvage:['Black box','Search the wrecks for route data before the Foreman wipes it.'],
 drift:['Overboard','Catch the drifting lifeboats before they turn back out to sea.'],
 gates:['Flood control','Stand on the pressure plates. Slab shuts the gates four times faster.'],
 bells:['Wake call','Stand in a bell circle when its golden ring hits the rim.'],
 tram:['All aboard','Board at each cyan station for a fast ride to the next stop.'],
 ice:['Cold storage','Free the frozen crew. Slam on the ice or hold to thaw.'],
 link:['Cable repair','Carry the cable to its twin socket. Link quickly for a bonus.'],
 drill:['Core sample','Dash through the rock with Wedge or hold to cut through.'],
 beacon:['Backscatter','Tune the dish in the ring. Face the gold star for faster tuning.'],
 orbit:['Orbital sync','Track the moving probe. Match its path to fill the signal bar.'],
 solar:['Sun harvest','Gather light in the cyan patch. Recharge in sunlight after each eclipse.'],
 forge:['Heart of iron','Hold the foundry floor. Each guard scrapped fuels the forge.'],
 weave:['Loose ends','Thread the lit eyelets in order. Finish each circuit for a pulse.']
}
export const pools=[
 Object.keys(jobs).slice(0,6),
 ['drift','gates','bells','tram','rescue','escort','hunt','cells'],
 ['ice','link','drill','beacon','gates','tram','salvage','hunt'],
 ['orbit','solar','forge','weave','link','drill','bells','relay','hunt']
]

// Route pictograms share the 64-unit workshop stencil.
export const jobMarks={
 drift:'M5 29L32 22L59 29L48 43H16ZM18 26V13H46V26M32 22V40M8 51Q16 57 24 51T40 51T56 51',
 gates:'M8 55V10H56V55M16 50V20H48V50ZM24 20V50M40 20V50M16 35H48',
 bells:'M10 45H54L48 37V27Q48 12 32 12T16 27V37ZM26 50Q32 60 38 50M32 12V6M10 13L5 22M54 13L59 22',
 tram:'M14 45V16L21 9H43L50 16V45ZM14 29H50M22 36H27M37 36H42M22 45L10 58M42 45L54 58M16 52H48',
 ice:'M32 4V60M9 18L55 46M9 46L55 18M23 9L32 17L41 9M23 55L32 47L41 55M9 28L19 24L17 13M55 28L45 24L47 13M9 36L19 40L17 51M55 36L45 40L47 51',
 link:'M12 8H30V25H12ZM34 39H52V56H34ZM21 25V43Q21 47 26 47H34M43 39V21Q43 16 38 16H30',
 drill:'M11 9H53V20H11ZM18 20V36L32 57L46 36V20M18 32L46 24M22 42L45 35',
 beacon:'M14 16L48 50Q11 54 14 16ZM32 34L44 22M40 13Q51 13 51 24M39 5Q59 5 59 25M24 45L19 56H41L38 49',
 orbit:'M32 16A16 16 0 1 1 31.9 16M15 29Q-12 60 35 38T48 24M48 9H56V17H48Z',
 solar:'M32 17A15 15 0 1 1 31.9 17M32 4V12M32 52V60M4 32H12M52 32H60M12 12L18 18M46 46L52 52M12 52L18 46M46 18L52 12',
 forge:'M5 21H57L49 33H40Q35 46 47 48V54H17V48Q29 46 24 33H13ZM26 15L22 8M38 15L42 8M32 13V5',
 weave:'M10 9V55M54 9V55M20 9V55M32 9V55M44 9V55M10 16H54V27H10V38H54V49H10'
}

import {jobMarks} from './jobs.js'
// Small die-cut pictograms drawn in the same grid as the machine plates.
const marks={...jobMarks,
 Ball:'M32 6A26 26 0 1 1 31.9 6M10 20Q34 51 54 20M32 6Q12 32 32 58M32 6Q52 32 32 58',
 Wedge:'M4 44L31 7L60 44L32 56ZM31 7L32 56M15 38L33 46L50 38',
 Slab:'M6 29L39 11L58 22L25 41ZM6 29V43L25 54L58 35V22M25 41V54M19 22L39 34',
 Hull:'M32 5L54 14V30Q53 49 32 59Q11 49 10 30V14ZM32 19V43M20 31H44',
 Link:'M26 27L38 15A11 11 0 0 1 54 31L41 44M38 37L25 50A11 11 0 0 1 9 34L23 20M23 41L41 23',
 Salvage:'M5 26L17 10H47L59 26L32 57ZM5 26H59M17 10L32 57L47 10M21 26L32 10L43 26',
 rescue:'M9 21H55V52H9ZM19 21V10H45V21M18 35H46M26 33V38M38 33V38M4 30V42M60 30V42',
 escort:'M10 45H54V23H10ZM17 23L22 11H42L47 23M16 52H22M42 52H48M21 35H43',
 relay:'M32 15V48M16 54H48M23 32Q12 21 23 10M41 32Q52 21 41 10M11 41Q-5 20 11 4M53 41Q69 20 53 4',
 hunt:'M32 12A20 20 0 1 1 31.9 12M32 4V22M32 42V60M4 32H22M42 32H60',
 cells:'M18 11H46V57H18ZM26 5H38M35 19L26 35H37L30 48',
 boss:'M7 19L19 8H45L57 19V40L46 45V55H18V45L7 40ZM16 24L27 30L16 34ZM48 24L37 30L48 34ZM27 46V55M37 46V55'
}
export const icon=name=>'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" aria-hidden="true"><path d="'+(marks[name]||marks.Salvage)+'"/></svg>'
export const radio=[
 ['Pip','Seven? The others are locked in cages. Please get them out.'],
 ['Seven','The log says they took the east line. Hold on, Pip.'],
 ['Pip','I left two little dents in the carriage door. You know the ones.'],
 ['Seven','I see the dents. I’m right behind you.'],
 ['Pip','They use the crushers to strip the wheels off old bots. Watch your tracks.'],
 ['Seven','Water’s coming through the floor. Where are the pumps?'],
 ['Pip','The blue pipes! The crew knows how to open them.'],
 ['Seven','The water’s going down. I can see your tracks again.'],
 ['Pip','I can hear the big pump starting. Hide behind something heavy.'],
 ['Seven','That thing is sitting on the valve. I’ll move it.'],
 ['Pip','It’s so hot the paint’s coming off my hands.'],
 ['Seven','Wrap them in the rag I gave you. The one with the stars.'],
 ['Pip','I gave it to a little welder. She’s scared too.'],
 ['Seven','Keep her close. I’m shutting these burners down.'],
 ['Pip','That stack on its back is feeding the fire.'],
 ['Seven','Two taps if you can hear me. Pip?'],
 ['Crew','We hear you, Seven. Half the yard hears you.'],
 ['Pip','I plugged the radio into the freight line. Listen!'],
 ['Crew','Every bot on this line is ready. Just give us the signal.'],
 ['Seven','Wait for the lights to go out. Then run.'],
 ['Pip','The door’s open. The crew’s getting through!'],
 ['Seven','Are you with them? Pip, are you out?'],
 ['Pip','Someone has to keep a hand on this switch.'],
 ['Seven','You kept the door open for everyone. Now I’m coming for you.'],
 ['Foreman','Unit 07. Your maintenance record ends here.']
]

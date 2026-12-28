import {halls,cafes} from './layout.js'
// East, height, south, look-at east, height, south. Walking views are independent.
export const places=[
 ['Amrit Sarovar','Campus heart',[38,15.8,-152,206,3.1,-72],[63,-137,232,9,-110]],
 ['Learning Resource Center','Library',[158,8,-105,225,10.8,-114],[177,-109,215,9,-112]],
 ['Abhinandan Bhawan','Administration',[70,17,10,156,17,-23],[87,-17,157,16,-20]],
 ['Academic PODs','Research',[277,54,-24,387,12,-115],[337,-125,412,6,-119]],
 ['Lecture Hall Complex','Teaching',[339,22,12,390,7,79],[347,38,391,6,80]],
 ['Nalanda Auditorium','Arts and events',[457,24,245,413,10,148],[429,219,410,9,149]],
 ['Seminar Hall Complex','Teaching',[510,31,32,452,7,95],[468,40,447,6,95]],
 ['Central Dining Hall','Student life',[475,35,-204,559,5,-153],[529,-148,554,3,-148]],
 ['CVR Hostel','Covered walk · Cycle parking',[360,56,-522,409.915,8,-450.235]],
 ['Hostel courts','Student residences',[268,85,-208,435,6,-368],[393,-326,421,6,-260]],
 ['J. C. Bose Hall','South · JC Bose',[537,34,114,580,10,32],[566,66,583,9,29]],
 ['Sports Complex','Sports and recreation',[-152,36,-176,-52,5,-217],[-68,-179,-68,4,-215]],
 ['Cricket ground','Sports and recreation',[-179,49,-54,-60,1,-114],[-129,-82,-65,2,-113]],
 ['Athletics ground','Sports and recreation',[-141,65,-276,-55,1,-365],[-79,-305,-59,2,-367]],
 ['Health Centre','Campus services',[650,18,302,676,5,244],[675,282,671,4,242]],
 ['Vindhyachal Guest House','Hospitality',[525,15,438,613,5,428],[567,432,615,4,428]],
 ['Faculty residences','Narmada and Kshipra',[197,56,658,265,10,547],[320,598,251,6,554]],
 ['Central Workshop','Research',[50,26,337,123,6,272],[122,315,104,4,266]],
 ['Gate 1A','Khandwa Road',[-798,5,-176,-741,3,-170],[-776,-176,-748,3,-174]],
 ['Gate 1B','Campus approach',[-343,6,-75,-298,3,-61],[-325,-65,-296,3,-58]],
 ['Gate 2','South approach',[-485,6,989,-430,3,988],[-468,992,-434,3,988]],
 ['Simrol campus','Aerial overview',[-609,708,423,276,0,43],[224,-170,232,8,-112]],
 ['PM-AJAY Hostel','Eastern residences',[608,38,-397,681.09,9,-398.74],[633,-371,681,9,-396]],
 ['HJB Hostel','Homi Jehangir Bhabha · North',[529,56,-334,488.48,8,-413.2],[488,-352,488,10,-413]],
 ['VSB Hostel','BH07 · Visvesvaraya Hall',[456,44,-565,518.495,9,-488.2]],
 ['DAH North','Hostel courts',[306,55,-430,378.92,8,-380.23],[439,-346,379,10,-380]],
 ['DAH South','Hostel courts',[279,48,-269,345.53,8,-304.41],[346,-243,345,10,-304]],
 ['APJ Hostel','Beside DAH · Hostel courts',[495,53,-211,428.22,8,-257.69],[428,-197,428,10,-258]],
 ['Sunset promenade','Amrit Sarovar · East bank',[178,6.9,-145,117,11,-114],[164,-139,114,6,-113]]
]
// The colour key belongs to the map only. Source names remain in campus.json.
export const hostelPins={
 8:[1369523315,'#ff8153','cvr cycle parking'],
 22:[1595241763,'#75da75','pm ajay pmajay pm ajayu'],
 23:[1369517385,'#fa87bf','hjb homi jehangir bhabha hostel'],
 24:[1595241771,'#f7cf50','vsb bh07 bh 07 bh-07 hostel visvesvaraya vishweshwaraya'],
 25:[1369517512,'#63d8ed','dah da hostel'],
 26:[1369516802,'#63d8ed','dah da hostel'],
 27:[1369518080,'#fdf4de','apj abdul kalam']
}
// A view can be composed off-centre. Anchor the pin to the landmark instead.
export const anchors=places.map(([, ,pose],i)=>
 ({0:[114.9,-112.8],28:[164,-139]})[i]||[pose[3],pose[5]])
export const firstCafe=places.length
for(const h of halls){
 places[h.index][3]=h.walk
 if(h.index===23||h.index===27)places[h.index][2]=[...h.door.point(12,9,36),...h.door.point(0,6,1)]
 if(h.index===25||h.index===26)places[h.index][2]=[...h.door.point(9,22,23),...h.door.point(0,7,0)]
 if(h.index===24)places[h.index][2]=[...h.site.point(-9,108,15),...h.site.point(0,4,0)]
}
for(const cafe of cafes){
 places.push(cafe.place)
 anchors.push(cafe.site.at(0,0))
}

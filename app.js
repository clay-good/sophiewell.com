// sophiewell.com - vanilla ES module application.
// All DOM updates use textContent or createElement. Raw HTML insertion is forbidden.

import { labelGate } from './lib/label-gate.js';
import { renderers as RA } from './views/group-a.js';
import { installDecimalComma } from './lib/decimal-comma.js';
import { installOfflineStatus } from './lib/offline-status.js';
import { renderers as RC } from './views/group-c.js';
import { renderers as RE } from './views/group-e.js';
import { renderers as RF } from './views/group-f.js';
import { renderers as RG } from './views/group-g.js';
import { renderers as RH } from './views/group-h.js';
import { renderers as RI } from './views/group-i.js';
import { renderers as RJ } from './views/group-j.js';
import { renderers as RKLMNO } from './views/group-klmno.js';
import { renderers as RV5 } from './views/group-v5.js';
import { renderers as RV6 } from './views/group-v6.js';
import { renderers as RV7 } from './views/group-v7.js';
import { renderers as RV8 } from './views/group-v8.js';
import { renderers as RV9 } from './views/group-v9.js';
import { renderers as RV10 } from './views/group-v10.js';
import { renderers as RV11 } from './views/group-v11.js';
import { renderers as RV12 } from './views/group-v12.js';
import { renderers as RV13 } from './views/group-v13.js';
import { renderers as RV14 } from './views/group-v14.js';
import { renderers as RV15 } from './views/group-v15.js';
import { renderers as RV16 } from './views/group-v16.js';
import { renderers as RV17 } from './views/group-v17.js';
import { renderers as RV18 } from './views/group-v18.js';
import { renderers as RV19 } from './views/group-v19.js';
import { renderers as RV20 } from './views/group-v20.js';
import { renderers as RV21 } from './views/group-v21.js';
import { renderers as RV22 } from './views/group-v22.js';
import { renderers as RV23 } from './views/group-v23.js';
import { renderers as RV24 } from './views/group-v24.js';
import { renderers as RV25 } from './views/group-v25.js';
import { renderers as RV26 } from './views/group-v26.js';
import { renderers as RV27 } from './views/group-v27.js';
import { renderers as RV28 } from './views/group-v28.js';
import { renderers as RV29 } from './views/group-v29.js';
import { renderers as RV30 } from './views/group-v30.js';
import { renderers as RV31 } from './views/group-v31.js';
import { renderers as RV32 } from './views/group-v32.js';
import { renderers as RV33 } from './views/group-v33.js';
import { renderers as RV34 } from './views/group-v34.js';
import { renderers as RV35 } from './views/group-v35.js';
import { renderers as RV36 } from './views/group-v36.js';
import { renderers as RV37 } from './views/group-v37.js';
import { renderers as RV38 } from './views/group-v38.js';
import { renderers as RV39 } from './views/group-v39.js';
import { renderers as RV40 } from './views/group-v40.js';
import { renderers as RV117 } from './views/group-v117.js';
import { renderers as RV118 } from './views/group-v118.js';
import { renderers as RV119 } from './views/group-v119.js';
import { renderers as RV120 } from './views/group-v120.js';
import { renderers as RV121 } from './views/group-v121.js';
import { renderers as RV122 } from './views/group-v122.js';
import { renderers as RV123 } from './views/group-v123.js';
import { renderers as RV124 } from './views/group-v124.js';
import { renderers as RV125 } from './views/group-v125.js';
import { renderers as RV126 } from './views/group-v126.js';
import { renderers as RV127 } from './views/group-v127.js';
import { renderers as RV128 } from './views/group-v128.js';
import { renderers as RV129 } from './views/group-v129.js';
import { renderers as RV130 } from './views/group-v130.js';
import { renderers as RV131 } from './views/group-v131.js';
import { renderers as RV132 } from './views/group-v132.js';
import { renderers as RV133 } from './views/group-v133.js';
import { renderers as RV134 } from './views/group-v134.js';
import { renderers as RV135 } from './views/group-v135.js';
import { renderers as RV136 } from './views/group-v136.js';
import { renderers as RV137 } from './views/group-v137.js';
import { renderers as RV138 } from './views/group-v138.js';
import { renderers as RV139 } from './views/group-v139.js';
import { renderers as RV140 } from './views/group-v140.js';
import { renderers as RV141 } from './views/group-v141.js';
import { renderers as RV142 } from './views/group-v142.js';
import { renderers as RV143 } from './views/group-v143.js';
import { renderers as RV144 } from './views/group-v144.js';
import { renderers as RV145 } from './views/group-v145.js';
import { renderers as RV146 } from './views/group-v146.js';
import { renderers as RV147 } from './views/group-v147.js';
import { renderers as RV148 } from './views/group-v148.js';
import { renderers as RV151 } from './views/group-v151.js';
import { renderers as RV152 } from './views/group-v152.js';
import { renderers as RV153 } from './views/group-v153.js';
import { renderers as RV154 } from './views/group-v154.js';
import { renderers as RV155 } from './views/group-v155.js';
import { renderers as RV156 } from './views/group-v156.js';
import { renderers as RV158 } from './views/group-v158.js';
import { renderers as RV159 } from './views/group-v159.js';
import { renderers as RV160 } from './views/group-v160.js';
import { renderers as RV161 } from './views/group-v161.js';
import { renderers as RV163 } from './views/group-v163.js';
import { renderers as RV185 } from './views/group-v185.js';
import { renderers as RV186 } from './views/group-v186.js';
import { renderers as RV187 } from './views/group-v187.js';
import { renderers as RV188 } from './views/group-v188.js';
import { renderers as RV189 } from './views/group-v189.js';
import { renderers as RV190 } from './views/group-v190.js';
import { renderers as RV191 } from './views/group-v191.js';
import { renderers as RV192 } from './views/group-v192.js';
import { renderers as RV193 } from './views/group-v193.js';
import { renderers as RV194 } from './views/group-v194.js';
import { renderers as RV195 } from './views/group-v195.js';
import { renderers as RV196 } from './views/group-v196.js';
import { renderers as RV197 } from './views/group-v197.js';
import { renderers as RV198 } from './views/group-v198.js';
import { renderers as RV199 } from './views/group-v199.js';
import { renderers as RV200 } from './views/group-v200.js';
import { renderers as RV201 } from './views/group-v201.js';
import { renderers as RV202 } from './views/group-v202.js';
import { renderers as RV203 } from './views/group-v203.js';
import { renderers as RV204 } from './views/group-v204.js';
import { renderers as RV205 } from './views/group-v205.js';
import { renderers as RV206 } from './views/group-v206.js';
import { renderers as RV207 } from './views/group-v207.js';
import { renderers as RV208 } from './views/group-v208.js';
import { renderers as RV209 } from './views/group-v209.js';
import { renderers as RV210 } from './views/group-v210.js';
import { renderers as RV211 } from './views/group-v211.js';
import { renderers as RV212 } from './views/group-v212.js';
import { renderers as RV213 } from './views/group-v213.js';
import { renderers as RV214 } from './views/group-v214.js';
import { renderers as RV215 } from './views/group-v215.js';
import { renderers as RV216 } from './views/group-v216.js';
import { renderers as RV217 } from './views/group-v217.js';
import { renderers as RV218 } from './views/group-v218.js';
import { renderers as RV219 } from './views/group-v219.js';
import { renderers as RV220 } from './views/group-v220.js';
import { renderers as RV221 } from './views/group-v221.js';
import { renderers as RV222 } from './views/group-v222.js';
import { renderers as RV223 } from './views/group-v223.js';
import { renderers as RV224 } from './views/group-v224.js';
import { renderers as RV225 } from './views/group-v225.js';
import { renderers as RV226 } from './views/group-v226.js';
import { renderers as RV227 } from './views/group-v227.js';
import { renderers as RV228 } from './views/group-v228.js';
import { renderers as RV229 } from './views/group-v229.js';
import { renderers as RV230 } from './views/group-v230.js';
import { renderers as RV231 } from './views/group-v231.js';
import { renderers as RV232 } from './views/group-v232.js';
import { renderers as RV233 } from './views/group-v233.js';
import { renderers as RV234 } from './views/group-v234.js';
import { renderers as RV235 } from './views/group-v235.js';
import { renderers as RV236 } from './views/group-v236.js';
import { renderers as RV237 } from './views/group-v237.js';
import { renderers as RV238 } from './views/group-v238.js';
import { renderers as RV239 } from './views/group-v239.js';
import { renderers as RV240 } from './views/group-v240.js';
import { renderers as RV241 } from './views/group-v241.js';
import { renderers as RV242 } from './views/group-v242.js';
import { renderers as RV243 } from './views/group-v243.js';
import { renderers as RV244 } from './views/group-v244.js';
import { renderers as RV245 } from './views/group-v245.js';
import { renderers as RV246 } from './views/group-v246.js';
import { renderers as RV247 } from './views/group-v247.js';
import { renderers as RV248 } from './views/group-v248.js';
import { renderers as RV249 } from './views/group-v249.js';
import { renderers as RV250 } from './views/group-v250.js';
import { renderers as RV251 } from './views/group-v251.js';
import { renderers as RV252 } from './views/group-v252.js';
import { renderers as RV253 } from './views/group-v253.js';
import { renderers as RV254 } from './views/group-v254.js';
import { renderers as RV255 } from './views/group-v255.js';
import { renderers as RV256 } from './views/group-v256.js';
import { renderers as RV257 } from './views/group-v257.js';
import { renderers as RV258 } from './views/group-v258.js';
import { renderers as RV260 } from './views/group-v260.js';
import { renderers as RV261 } from './views/group-v261.js';
import { renderers as RV262 } from './views/group-v262.js';
import { renderers as RV263 } from './views/group-v263.js';
import { renderers as RV265 } from './views/group-v265.js';
import { renderers as RV266 } from './views/group-v266.js';
import { renderers as RV267 } from './views/group-v267.js';
import { renderers as RV268 } from './views/group-v268.js';
import { renderers as RV269 } from './views/group-v269.js';
import { renderers as RV270 } from './views/group-v270.js';
import { renderers as RV271 } from './views/group-v271.js';
import { renderers as RV272 } from './views/group-v272.js';
import { renderers as RV273 } from './views/group-v273.js';
import { renderers as RV274 } from './views/group-v274.js';
import { renderers as RV275 } from './views/group-v275.js';
import { renderers as RV276 } from './views/group-v276.js';
import { renderers as RV277 } from './views/group-v277.js';
import { renderers as RV278 } from './views/group-v278.js';
import { renderers as RV279 } from './views/group-v279.js';
import { renderers as RV280 } from './views/group-v280.js';
import { renderers as RV281 } from './views/group-v281.js';
import { renderers as RV292 } from './views/group-v292.js';
import { renderers as RV294 } from './views/group-v294.js';
import { renderers as RV295 } from './views/group-v295.js';
import { renderers as RV296 } from './views/group-v296.js';
import { renderers as RV297 } from './views/group-v297.js';
import { renderers as RV298 } from './views/group-v298.js';
import { renderers as RV299 } from './views/group-v299.js';
import { renderers as RV300 } from './views/group-v300.js';
import { renderers as RV301 } from './views/group-v301.js';
import { renderers as RV302 } from './views/group-v302.js';
import { renderers as RV303 } from './views/group-v303.js';
import { renderers as RV304 } from './views/group-v304.js';
import { renderers as RV305 } from './views/group-v305.js';
import { renderers as RV306 } from './views/group-v306.js';
import { renderers as RV307 } from './views/group-v307.js';
import { renderers as RV308 } from './views/group-v308.js';
import { renderers as RV309 } from './views/group-v309.js';
import { renderers as RV310 } from './views/group-v310.js';
import { renderers as RV311 } from './views/group-v311.js';
import { renderers as RV312 } from './views/group-v312.js';
import { renderers as RV313 } from './views/group-v313.js';
import { renderers as RV314 } from './views/group-v314.js';
import { renderers as RV315 } from './views/group-v315.js';
import { renderers as RV316 } from './views/group-v316.js';
import { renderers as RV317 } from './views/group-v317.js';
import { renderers as RV318 } from './views/group-v318.js';
import { renderers as RV319 } from './views/group-v319.js';
import { renderers as RV320 } from './views/group-v320.js';
import { renderers as RV321 } from './views/group-v321.js';
import { renderers as RV322 } from './views/group-v322.js';
import { renderers as RV323 } from './views/group-v323.js';
import { renderers as RV324 } from './views/group-v324.js';
import { renderers as RV325 } from './views/group-v325.js';
import { renderers as RV326 } from './views/group-v326.js';
import { renderers as RV327 } from './views/group-v327.js';
import { renderers as RV328 } from './views/group-v328.js';
import { renderers as RV329 } from './views/group-v329.js';
import { renderers as RV330 } from './views/group-v330.js';
import { renderers as RV331 } from './views/group-v331.js';
import { renderers as RV332 } from './views/group-v332.js';
import { renderers as RV333 } from './views/group-v333.js';
import { renderers as RV334 } from './views/group-v334.js';
import { renderers as RV335 } from './views/group-v335.js';
import { renderers as RV336 } from './views/group-v336.js';
import { renderers as RV337 } from './views/group-v337.js';
import { renderers as RV338 } from './views/group-v338.js';
import { renderers as RV339 } from './views/group-v339.js';
import { renderers as RV340 } from './views/group-v340.js';
import { renderers as RV341 } from './views/group-v341.js';
import { renderers as RV342 } from './views/group-v342.js';
import { renderers as RV343 } from './views/group-v343.js';
import { renderers as RV344 } from './views/group-v344.js';
import { renderers as RV345 } from './views/group-v345.js';
import { renderers as RV346 } from './views/group-v346.js';
import { renderers as RV347 } from './views/group-v347.js';
import { renderers as RV348 } from './views/group-v348.js';
import { renderers as RV349 } from './views/group-v349.js';
import { renderers as RV350 } from './views/group-v350.js';
import { renderers as RV351 } from './views/group-v351.js';
import { renderers as RV352 } from './views/group-v352.js';
import { renderers as RV353 } from './views/group-v353.js';
import { renderers as RV354 } from './views/group-v354.js';
import { renderers as RV355 } from './views/group-v355.js';
import { renderers as RV356 } from './views/group-v356.js';
import { renderers as RV357 } from './views/group-v357.js';
import { renderers as RV358 } from './views/group-v358.js';
import { renderers as RV359 } from './views/group-v359.js';
import { renderers as RV360 } from './views/group-v360.js';
import { renderers as RV361 } from './views/group-v361.js';
import { renderers as RV362 } from './views/group-v362.js';
import { renderers as RV363 } from './views/group-v363.js';
import { renderers as RV364 } from './views/group-v364.js';
import { renderers as RV365 } from './views/group-v365.js';
import { renderers as RV366 } from './views/group-v366.js';
import { renderers as RV367 } from './views/group-v367.js';
import { renderers as RV368 } from './views/group-v368.js';
import { renderers as RV369 } from './views/group-v369.js';
import { renderers as RV370 } from './views/group-v370.js';
import { renderers as RV371 } from './views/group-v371.js';
import { renderers as RV372 } from './views/group-v372.js';
import { renderers as RV373 } from './views/group-v373.js';
import { renderers as RV374 } from './views/group-v374.js';
import { renderers as RV375 } from './views/group-v375.js';
import { renderers as RV376 } from './views/group-v376.js';
import { renderers as RV377 } from './views/group-v377.js';
import { renderers as RV378 } from './views/group-v378.js';
import { renderers as RV379 } from './views/group-v379.js';
import { renderers as RV380 } from './views/group-v380.js';
import { renderers as RV381 } from './views/group-v381.js';
import { renderers as RV382 } from './views/group-v382.js';
import { renderers as RV383 } from './views/group-v383.js';
import { renderers as RV384 } from './views/group-v384.js';
import { renderers as RV385 } from './views/group-v385.js';
import { renderers as RV386 } from './views/group-v386.js';
import { renderers as RV387 } from './views/group-v387.js';
import { renderers as RV388 } from './views/group-v388.js';
import { renderers as RV389 } from './views/group-v389.js';
import { renderers as RV390 } from './views/group-v390.js';
import { renderers as RV391 } from './views/group-v391.js';
import { renderers as RV393 } from './views/group-v393.js';
import { renderers as RV394 } from './views/group-v394.js';
import { renderers as RV395 } from './views/group-v395.js';
import { renderers as RV396 } from './views/group-v396.js';
import { renderers as RV397 } from './views/group-v397.js';
import { renderers as RV398 } from './views/group-v398.js';
import { renderers as RV399 } from './views/group-v399.js';
import { renderers as RV400 } from './views/group-v400.js';
import { renderers as RV401 } from './views/group-v401.js';
import { renderers as RV402 } from './views/group-v402.js';
import { renderers as RV403 } from './views/group-v403.js';
import { renderers as RV404 } from './views/group-v404.js';
import { renderers as RV405 } from './views/group-v405.js';
import { renderers as RV406 } from './views/group-v406.js';
import { renderers as RV407 } from './views/group-v407.js';
import { renderers as RV408 } from './views/group-v408.js';
import { renderers as RV409 } from './views/group-v409.js';
import { renderers as RV410 } from './views/group-v410.js';
import { renderers as RV411 } from './views/group-v411.js';
import { renderers as RV412 } from './views/group-v412.js';
import { renderers as RV413 } from './views/group-v413.js';
import { renderers as RV414 } from './views/group-v414.js';
import { renderers as RV415 } from './views/group-v415.js';
import { renderers as RV416 } from './views/group-v416.js';
import { renderers as RV417 } from './views/group-v417.js';
import { renderers as RV418 } from './views/group-v418.js';
import { renderers as RV419 } from './views/group-v419.js';
import { renderers as RV420 } from './views/group-v420.js';
import { renderers as RV421 } from './views/group-v421.js';
import { renderers as RV422 } from './views/group-v422.js';
import { renderers as RV423 } from './views/group-v423.js';
import { renderers as RV424 } from './views/group-v424.js';
import { renderers as RV425 } from './views/group-v425.js';
import { renderers as RV426 } from './views/group-v426.js';
import { renderers as RV427 } from './views/group-v427.js';
import { renderers as RV428 } from './views/group-v428.js';
import { renderers as RV429 } from './views/group-v429.js';
import { renderers as RV430 } from './views/group-v430.js';
import { renderers as RV431 } from './views/group-v431.js';
import { renderers as RV432 } from './views/group-v432.js';
import { renderers as RV433 } from './views/group-v433.js';
import { renderers as RV434 } from './views/group-v434.js';
import { renderers as RV435 } from './views/group-v435.js';
import { renderers as RV436 } from './views/group-v436.js';
import { renderers as RV437 } from './views/group-v437.js';
import { renderers as RV438 } from './views/group-v438.js';
import { renderers as RV439 } from './views/group-v439.js';
import { renderers as RV440 } from './views/group-v440.js';
import { renderers as RV441 } from './views/group-v441.js';
import { renderers as RV442 } from './views/group-v442.js';
import { renderers as RV443 } from './views/group-v443.js';
import { renderers as RV444 } from './views/group-v444.js';
import { renderers as RV445 } from './views/group-v445.js';
import { renderers as RV446 } from './views/group-v446.js';
import { renderers as RV447 } from './views/group-v447.js';
import { renderers as RV448 } from './views/group-v448.js';
import { renderers as RV449 } from './views/group-v449.js';
import { renderers as RV450 } from './views/group-v450.js';
import { renderers as RV451 } from './views/group-v451.js';
import { renderers as RV452 } from './views/group-v452.js';
import { renderers as RV454 } from './views/group-v454.js';
import { renderers as RV455 } from './views/group-v455.js';
import { renderers as RV456 } from './views/group-v456.js';
import { renderers as RV457 } from './views/group-v457.js';
import { renderers as RV458 } from './views/group-v458.js';
import { renderers as RV459 } from './views/group-v459.js';
import { renderers as RV460 } from './views/group-v460.js';
import { renderers as RV461 } from './views/group-v461.js';
import { renderers as RV462 } from './views/group-v462.js';
import { renderers as RV463 } from './views/group-v463.js';
import { renderers as RV464 } from './views/group-v464.js';
import { renderers as RV465 } from './views/group-v465.js';
import { renderers as RV466 } from './views/group-v466.js';
import { renderers as RV467 } from './views/group-v467.js';
import { renderers as RV468 } from './views/group-v468.js';
import { renderers as RV469 } from './views/group-v469.js';
import { renderers as RV470 } from './views/group-v470.js';
import { renderers as RV471 } from './views/group-v471.js';
import { renderers as RV472 } from './views/group-v472.js';
import { renderers as RV473 } from './views/group-v473.js';
import { renderers as RV474 } from './views/group-v474.js';
import { renderers as RV475 } from './views/group-v475.js';
import { renderers as RV476 } from './views/group-v476.js';
import { renderers as RV477 } from './views/group-v477.js';
import { renderers as RV478 } from './views/group-v478.js';
import { renderers as RV479 } from './views/group-v479.js';
import { renderers as RV480 } from './views/group-v480.js';
import { renderers as RV481 } from './views/group-v481.js';
import { renderers as RV482 } from './views/group-v482.js';
import { renderers as RV483 } from './views/group-v483.js';
import { renderers as RV484 } from './views/group-v484.js';
import { renderers as RV485 } from './views/group-v485.js';
import { renderers as RV486 } from './views/group-v486.js';
import { renderers as RV487 } from './views/group-v487.js';
import { renderers as RV488 } from './views/group-v488.js';
import { renderers as RV489 } from './views/group-v489.js';
import { renderers as RV490 } from './views/group-v490.js';
import { renderers as RV491 } from './views/group-v491.js';
import { renderers as RV492 } from './views/group-v492.js';
import { renderers as RV493 } from './views/group-v493.js';
import { renderers as RV494 } from './views/group-v494.js';
import { renderers as RV495 } from './views/group-v495.js';
import { renderers as RV496 } from './views/group-v496.js';
import { renderers as RV497 } from './views/group-v497.js';
import { renderers as RV498 } from './views/group-v498.js';
import { renderers as RV499 } from './views/group-v499.js';
import { renderers as RV500 } from './views/group-v500.js';
import { renderers as RV501 } from './views/group-v501.js';
import { renderers as RV502 } from './views/group-v502.js';
import { renderers as RV503 } from './views/group-v503.js';
import { renderers as RV504 } from './views/group-v504.js';
import { renderers as RV505 } from './views/group-v505.js';
import { renderers as RV506 } from './views/group-v506.js';
import { renderers as RV508 } from './views/group-v508.js';
import { renderers as RV509 } from './views/group-v509.js';
import { renderers as RV510 } from './views/group-v510.js';
import { renderers as RV511 } from './views/group-v511.js';
import { renderers as RV512 } from './views/group-v512.js';
import { renderers as RV513 } from './views/group-v513.js';
import { renderers as RV514 } from './views/group-v514.js';
import { renderers as RV515 } from './views/group-v515.js';
import { renderers as RV516 } from './views/group-v516.js';
import { renderers as RV517 } from './views/group-v517.js';
import { renderers as RV518 } from './views/group-v518.js';
import { renderers as RV519 } from './views/group-v519.js';
import { renderers as RV520 } from './views/group-v520.js';
import { renderers as RV521 } from './views/group-v521.js';
import { renderers as RV522 } from './views/group-v522.js';
import { renderers as RV523 } from './views/group-v523.js';
import { renderers as RV525 } from './views/group-v525.js';
import { renderers as RV524 } from './views/group-v524.js';
import { renderers as RV526 } from './views/group-v526.js';
import { renderers as RV527 } from './views/group-v527.js';
import { renderers as RV528 } from './views/group-v528.js';
import { renderers as RV529 } from './views/group-v529.js';
import { renderers as RV530 } from './views/group-v530.js';
import { renderers as RV531 } from './views/group-v531.js';
import { renderers as RV532 } from './views/group-v532.js';
import { renderers as RV533 } from './views/group-v533.js';
import { renderers as RV534 } from './views/group-v534.js';
import { renderers as RV535 } from './views/group-v535.js';
import { renderers as RV536 } from './views/group-v536.js';
import { renderers as RV537 } from './views/group-v537.js';
import { renderers as RV538 } from './views/group-v538.js';
import { renderers as RV539 } from './views/group-v539.js';
import { renderers as RV540 } from './views/group-v540.js';
import { renderers as RV541 } from './views/group-v541.js';
import { renderers as RV542 } from './views/group-v542.js';
import { renderers as RV543 } from './views/group-v543.js';
import { renderers as RV544 } from './views/group-v544.js';
import { renderers as RV545 } from './views/group-v545.js';
import { renderers as RV546 } from './views/group-v546.js';
import { renderers as RV547 } from './views/group-v547.js';
import { renderers as RV548 } from './views/group-v548.js';
import { renderers as RV549 } from './views/group-v549.js';
import { renderers as RV550 } from './views/group-v550.js';
import { renderers as RV551 } from './views/group-v551.js';
import { renderers as RV552 } from './views/group-v552.js';
import { renderers as RV553 } from './views/group-v553.js';
import { renderers as RV554 } from './views/group-v554.js';
import { renderers as RV555 } from './views/group-v555.js';
import { renderers as RV556 } from './views/group-v556.js';
import { renderers as RV557 } from './views/group-v557.js';
import { renderers as RV558 } from './views/group-v558.js';
import { renderers as RV559 } from './views/group-v559.js';
import { renderers as RV560 } from './views/group-v560.js';
import { renderers as RV561 } from './views/group-v561.js';
import { renderers as RV562 } from './views/group-v562.js';
import { renderers as RV563 } from './views/group-v563.js';
import { renderers as RV564 } from './views/group-v564.js';
import { renderers as RV565 } from './views/group-v565.js';
import { renderers as RV566 } from './views/group-v566.js';
import { renderers as RV567 } from './views/group-v567.js';
import { renderers as RV568 } from './views/group-v568.js';
import { renderers as RV569 } from './views/group-v569.js';
import { renderers as RV570 } from './views/group-v570.js';
import { renderers as RV571 } from './views/group-v571.js';
import { renderers as RV572 } from './views/group-v572.js';
import { renderers as RV573 } from './views/group-v573.js';
import { renderers as RV574 } from './views/group-v574.js';
import { renderers as RV575 } from './views/group-v575.js';
import { renderers as RV576 } from './views/group-v576.js';
import { renderers as RV577 } from './views/group-v577.js';
import { renderers as RV578 } from './views/group-v578.js';
import { renderers as RV579 } from './views/group-v579.js';
import { renderers as RV580 } from './views/group-v580.js';
import { renderers as RV581 } from './views/group-v581.js';
import { renderers as RV582 } from './views/group-v582.js';
import { renderers as RV583 } from './views/group-v583.js';
import { renderers as RV584 } from './views/group-v584.js';
import { renderers as RV585 } from './views/group-v585.js';
import { renderers as RV586 } from './views/group-v586.js';
import { renderers as RV587 } from './views/group-v587.js';
import { renderers as RV588 } from './views/group-v588.js';
import { renderers as RV589 } from './views/group-v589.js';
import { renderers as RV590 } from './views/group-v590.js';
import { renderers as RV591 } from './views/group-v591.js';
import { renderers as RV592 } from './views/group-v592.js';
import { renderers as RV593 } from './views/group-v593.js';
import { renderers as RV594 } from './views/group-v594.js';
import { renderers as RV595 } from './views/group-v595.js';
import { renderers as RV596 } from './views/group-v596.js';
import { renderers as RV597 } from './views/group-v597.js';
import { renderers as RV598 } from './views/group-v598.js';
import { renderers as RV599 } from './views/group-v599.js';
import { renderers as RV600 } from './views/group-v600.js';
import { renderers as RV601 } from './views/group-v601.js';
import { renderers as RV602 } from './views/group-v602.js';
import { renderers as RV603 } from './views/group-v603.js';
import { renderers as RV604 } from './views/group-v604.js';
import { renderers as RV605 } from './views/group-v605.js';
import { renderers as RV606 } from './views/group-v606.js';
import { renderers as RV607 } from './views/group-v607.js';
import { renderers as RV608 } from './views/group-v608.js';
import { renderers as RV609 } from './views/group-v609.js';
import { renderers as RV610 } from './views/group-v610.js';
import { renderers as RV611 } from './views/group-v611.js';
import { renderers as RV612 } from './views/group-v612.js';
import { renderers as RV613 } from './views/group-v613.js';
import { renderers as RV614 } from './views/group-v614.js';
import { renderers as RV615 } from './views/group-v615.js';
import { renderers as RV616 } from './views/group-v616.js';
import { renderers as RV617 } from './views/group-v617.js';
import { renderers as RV618 } from './views/group-v618.js';
import { renderers as RV638 } from './views/group-v638.js';
import { renderers as RV639 } from './views/group-v639.js';
import { renderers as RV640 } from './views/group-v640.js';
import { renderers as RV641 } from './views/group-v641.js';
import { renderers as RV642 } from './views/group-v642.js';
import { renderers as RV643 } from './views/group-v643.js';
import { renderers as RV644 } from './views/group-v644.js';
import { renderers as RV645 } from './views/group-v645.js';
import { renderers as RV646 } from './views/group-v646.js';
import { renderers as RV647 } from './views/group-v647.js';
import { renderers as RV648 } from './views/group-v648.js';
import { renderers as RV649 } from './views/group-v649.js';
import { renderers as RV650 } from './views/group-v650.js';
import { renderers as RV651 } from './views/group-v651.js';
import { renderers as RV652 } from './views/group-v652.js';
import { renderers as RV653 } from './views/group-v653.js';
import { renderers as RV654 } from './views/group-v654.js';
import { renderers as RV655 } from './views/group-v655.js';
import { renderers as RV656 } from './views/group-v656.js';
import { renderers as RV657 } from './views/group-v657.js';
import { renderers as RV658 } from './views/group-v658.js';
import { renderers as RV659 } from './views/group-v659.js';
import { renderers as RV660 } from './views/group-v660.js';
import { renderers as RV661 } from './views/group-v661.js';
import { renderers as RV662 } from './views/group-v662.js';
import { renderers as RV663 } from './views/group-v663.js';
import { renderers as RV664 } from './views/group-v664.js';
import { renderers as RV665 } from './views/group-v665.js';
import { renderers as RV666 } from './views/group-v666.js';
import { renderers as RV667 } from './views/group-v667.js';
import { renderers as RV668 } from './views/group-v668.js';
import { renderers as RV669 } from './views/group-v669.js';
import { renderers as RV670 } from './views/group-v670.js';
import { renderers as RV671 } from './views/group-v671.js';
import { renderers as RV672 } from './views/group-v672.js';
import { renderers as RV673 } from './views/group-v673.js';
import { renderers as RV674 } from './views/group-v674.js';
import { renderers as RV675 } from './views/group-v675.js';
import { renderers as RV676 } from './views/group-v676.js';
import { renderers as RV677 } from './views/group-v677.js';
import { renderers as RV678 } from './views/group-v678.js';
import { renderers as RV679 } from './views/group-v679.js';
import { renderers as RV680 } from './views/group-v680.js';
import { renderers as RV681 } from './views/group-v681.js';
import { renderers as RV682 } from './views/group-v682.js';
import { renderers as RV683 } from './views/group-v683.js';
import { renderers as RV684 } from './views/group-v684.js';
import { renderers as RV685 } from './views/group-v685.js';
import { renderers as RV686 } from './views/group-v686.js';
import { renderers as RV687 } from './views/group-v687.js';
import { renderers as RV688 } from './views/group-v688.js';
import { renderers as RV689 } from './views/group-v689.js';
import { renderers as RV690 } from './views/group-v690.js';
import { renderers as RV691 } from './views/group-v691.js';
import { renderers as RV692 } from './views/group-v692.js';
import { renderers as RV693 } from './views/group-v693.js';
import { renderers as RV694 } from './views/group-v694.js';
import { renderers as RV695 } from './views/group-v695.js';
import { renderers as RV696 } from './views/group-v696.js';
import { renderers as RV698 } from './views/group-v698.js';
import { renderers as RV699 } from './views/group-v699.js';
import { renderers as RV700 } from './views/group-v700.js';
import { renderers as RV701 } from './views/group-v701.js';
import { renderers as RV702 } from './views/group-v702.js';
import { renderers as RV703 } from './views/group-v703.js';
import { renderers as RV704 } from './views/group-v704.js';
import { renderers as RV705 } from './views/group-v705.js';
import { renderers as RV706 } from './views/group-v706.js';
import { renderers as RV707 } from './views/group-v707.js';
import { renderers as RV708 } from './views/group-v708.js';
import { renderers as RV709 } from './views/group-v709.js';
import { renderers as RV710 } from './views/group-v710.js';
import { renderers as RV711 } from './views/group-v711.js';
import { renderers as RV712 } from './views/group-v712.js';
import { renderers as RV713 } from './views/group-v713.js';
import { renderers as RV714 } from './views/group-v714.js';
import { renderers as RV715 } from './views/group-v715.js';
import { renderers as RV716 } from './views/group-v716.js';
import { renderers as RV717 } from './views/group-v717.js';
import { renderers as RV718 } from './views/group-v718.js';
import { renderers as RV719 } from './views/group-v719.js';
import { renderers as RV720 } from './views/group-v720.js';
import { renderers as RV721 } from './views/group-v721.js';
import { renderers as RV722 } from './views/group-v722.js';
import { renderers as RV723 } from './views/group-v723.js';
import { renderers as RV724 } from './views/group-v724.js';
import { renderers as RV725 } from './views/group-v725.js';
import { renderers as RV726 } from './views/group-v726.js';
import { renderers as RV727 } from './views/group-v727.js';
import { renderers as RV728 } from './views/group-v728.js';
import { renderers as RV729 } from './views/group-v729.js';
import { renderers as RV730 } from './views/group-v730.js';
import { renderers as RV731 } from './views/group-v731.js';
import { renderers as RV732 } from './views/group-v732.js';
import { renderers as RV733 } from './views/group-v733.js';
import { renderers as RV734 } from './views/group-v734.js';
import { renderers as RV735 } from './views/group-v735.js';
import { renderers as RV737 } from './views/group-v737.js';
import { renderers as RV738 } from './views/group-v738.js';
import { renderers as RV739 } from './views/group-v739.js';
import { renderers as RV740 } from './views/group-v740.js';
import { renderers as RV773 } from './views/group-v773.js';
import { renderers as RV774 } from './views/group-v774.js';
import { renderers as RV775 } from './views/group-v775.js';
import { renderers as RV776 } from './views/group-v776.js';
import { renderers as RV777 } from './views/group-v777.js';
import { renderers as RV778 } from './views/group-v778.js';
import { renderers as RV779 } from './views/group-v779.js';
import { renderers as RV780 } from './views/group-v780.js';
import { renderers as RV781 } from './views/group-v781.js';
import { renderers as RV782 } from './views/group-v782.js';
import { renderers as RV783 } from './views/group-v783.js';
import { renderers as RV784 } from './views/group-v784.js';
import { renderers as RV785 } from './views/group-v785.js';
import { renderers as RV786 } from './views/group-v786.js';
import { renderers as RV787 } from './views/group-v787.js';
import { renderers as RV788 } from './views/group-v788.js';
import { renderers as RV789 } from './views/group-v789.js';
import { renderers as RV790 } from './views/group-v790.js';
import { renderers as RV791 } from './views/group-v791.js';
import { renderers as RV792 } from './views/group-v792.js';
import { renderers as RV793 } from './views/group-v793.js';
import { renderers as RV794 } from './views/group-v794.js';
import { renderers as RV795 } from './views/group-v795.js';
import { renderers as RV796 } from './views/group-v796.js';
import { renderers as RV797 } from './views/group-v797.js';
import { renderers as RV798 } from './views/group-v798.js';
import { renderers as RV799 } from './views/group-v799.js';
import { renderers as RV800 } from './views/group-v800.js';
import { renderers as RV801 } from './views/group-v801.js';
import { renderers as RV802 } from './views/group-v802.js';
import { renderers as RV803 } from './views/group-v803.js';
import { renderers as RV804 } from './views/group-v804.js';
import { renderers as RV805 } from './views/group-v805.js';
import { renderers as RV806 } from './views/group-v806.js';
import { renderers as RV807 } from './views/group-v807.js';
import { renderers as RV808 } from './views/group-v808.js';
import { renderers as RV809 } from './views/group-v809.js';
import { renderers as RV810 } from './views/group-v810.js';
import { renderers as RV811 } from './views/group-v811.js';
import { renderers as RV812 } from './views/group-v812.js';
import { renderers as RV813 } from './views/group-v813.js';
import { renderers as RV814 } from './views/group-v814.js';
import { renderers as RV815 } from './views/group-v815.js';
import { renderers as RV816 } from './views/group-v816.js';
import { renderers as RV817 } from './views/group-v817.js';
import { renderers as RV818 } from './views/group-v818.js';
import { renderers as RV819 } from './views/group-v819.js';
import { renderers as RV820 } from './views/group-v820.js';
import { renderers as RV821 } from './views/group-v821.js';
import { renderers as RV822 } from './views/group-v822.js';
import { renderers as RV823 } from './views/group-v823.js';
import { renderers as RV824 } from './views/group-v824.js';
import { renderers as RV825 } from './views/group-v825.js';
import { renderers as RV826 } from './views/group-v826.js';
import { renderers as RV827 } from './views/group-v827.js';
import { renderers as RV828 } from './views/group-v828.js';
import { renderers as RV829 } from './views/group-v829.js';
import { renderers as RV830 } from './views/group-v830.js';
import { renderers as RV831 } from './views/group-v831.js';
import { renderers as RV832 } from './views/group-v832.js';
import { renderers as RV833 } from './views/group-v833.js';
import { renderers as RV834 } from './views/group-v834.js';
import { renderers as RV835 } from './views/group-v835.js';
import { renderers as RV836 } from './views/group-v836.js';
import { renderers as RV837 } from './views/group-v837.js';
import { renderers as RV838 } from './views/group-v838.js';
import { renderers as RV839 } from './views/group-v839.js';
import { renderers as RV840 } from './views/group-v840.js';
import { renderers as RV841 } from './views/group-v841.js';
import { renderers as RV842 } from './views/group-v842.js';
import { renderers as RV843 } from './views/group-v843.js';
import { renderers as RV844 } from './views/group-v844.js';
import { renderers as RV845 } from './views/group-v845.js';
import { renderers as RV846 } from './views/group-v846.js';
import { renderers as RV847 } from './views/group-v847.js';
import { renderers as RV848 } from './views/group-v848.js';
import { renderers as RV849 } from './views/group-v849.js';
import { renderers as RV850 } from './views/group-v850.js';
import { renderers as RV851 } from './views/group-v851.js';
import { renderers as RV852 } from './views/group-v852.js';
import { renderers as RV853 } from './views/group-v853.js';
import { renderers as RV854 } from './views/group-v854.js';
import { renderers as RV855 } from './views/group-v855.js';
import { renderers as RV856 } from './views/group-v856.js';
import { renderers as RV857 } from './views/group-v857.js';
import { renderers as RV858 } from './views/group-v858.js';
import { renderers as RV859 } from './views/group-v859.js';
import { renderers as RV860 } from './views/group-v860.js';
import { renderers as RV861 } from './views/group-v861.js';
import { renderers as RV862 } from './views/group-v862.js';
import { renderers as RV863 } from './views/group-v863.js';
import { renderers as RV864 } from './views/group-v864.js';
import { renderers as RV865 } from './views/group-v865.js';
import { renderers as RV866 } from './views/group-v866.js';
import { renderers as RV867 } from './views/group-v867.js';
import { renderers as RV868 } from './views/group-v868.js';
import { renderers as RV869 } from './views/group-v869.js';
import { renderers as RV870 } from './views/group-v870.js';
import { renderers as RV872 } from './views/group-v872.js';
import { renderers as RV873 } from './views/group-v873.js';
import { renderers as RV874 } from './views/group-v874.js';
import { renderers as RV875 } from './views/group-v875.js';
import { renderers as RV876 } from './views/group-v876.js';
import { renderers as RV877 } from './views/group-v877.js';
import { renderers as RV878 } from './views/group-v878.js';
import { renderers as RV879 } from './views/group-v879.js';
import { renderers as RV880 } from './views/group-v880.js';
import { renderers as RV881 } from './views/group-v881.js';
import { renderers as RV882 } from './views/group-v882.js';
import { renderers as RV883 } from './views/group-v883.js';
import { renderers as RV884 } from './views/group-v884.js';
import { renderers as RV885 } from './views/group-v885.js';
import { renderers as RV886 } from './views/group-v886.js';
import { renderers as RV887 } from './views/group-v887.js';
import { renderers as RV888 } from './views/group-v888.js';
import { renderers as RV889 } from './views/group-v889.js';
import { renderers as RV890 } from './views/group-v890.js';
import { renderers as RV891 } from './views/group-v891.js';
import { renderers as RV892 } from './views/group-v892.js';
import { renderers as RV894 } from './views/group-v894.js';
import { renderers as RV895 } from './views/group-v895.js';
import { renderers as RV896 } from './views/group-v896.js';
import { renderers as RV897 } from './views/group-v897.js';
import { renderers as RV898 } from './views/group-v898.js';
import { renderers as RV899 } from './views/group-v899.js';
import { renderers as RV900 } from './views/group-v900.js';
import { renderers as RV901 } from './views/group-v901.js';
import { renderers as RV902 } from './views/group-v902.js';
import { renderers as RV903 } from './views/group-v903.js';
import { renderers as RV905 } from './views/group-v905.js';
import { renderers as RV906 } from './views/group-v906.js';
import { renderers as RV907 } from './views/group-v907.js';
import { renderers as RV908 } from './views/group-v908.js';
import { renderers as RV909 } from './views/group-v909.js';
import { renderers as RV910 } from './views/group-v910.js';
import { renderers as RV911 } from './views/group-v911.js';
import { renderers as RV912 } from './views/group-v912.js';
import { renderers as RV916 } from './views/group-v916.js';
import { renderers as RV917 } from './views/group-v917.js';
import { renderers as RV918 } from './views/group-v918.js';
import { renderers as RV919 } from './views/group-v919.js';
import { renderers as RV920 } from './views/group-v920.js';
import { renderers as RV921 } from './views/group-v921.js';
import { renderers as RV922 } from './views/group-v922.js';
import { renderers as RV923 } from './views/group-v923.js';
import { renderers as RV924 } from './views/group-v924.js';
import { renderers as RV925 } from './views/group-v925.js';
import { renderers as RV927 } from './views/group-v927.js';
import { renderers as RV928 } from './views/group-v928.js';
import { renderers as RV932 } from './views/group-v932.js';
import { renderers as RV958 } from './views/group-v958.js';
import { renderers as RV960 } from './views/group-v960.js';
import { renderers as RV1061 } from './views/group-v1061.js';
import { renderers as RV1062 } from './views/group-v1062.js';
import { renderers as RV1240 } from './views/group-v1240.js';
import { renderers as RV1241 } from './views/group-v1241.js';
import { renderers as RV1242 } from './views/group-v1242.js';
import { renderers as RV1243 } from './views/group-v1243.js';
import { renderers as RV1400 } from './views/group-v1400.js';
import { renderers as RV1389 } from './views/group-v1389.js';
import { renderers as RV1393 } from './views/group-v1393.js';
import { renderers as RV1397 } from './views/group-v1397.js';
import { renderers as RV1395 } from './views/group-v1395.js';
import { renderers as RV1390 } from './views/group-v1390.js';
import { renderers as RV1391 } from './views/group-v1391.js';
import { renderers as RV1392 } from './views/group-v1392.js';
import { renderers as RV1394 } from './views/group-v1394.js';
import { renderers as RV1399 } from './views/group-v1399.js';
import { renderers as RV1398 } from './views/group-v1398.js';
import { renderers as RV1401 } from './views/group-v1401.js';
import { renderers as RV1412 } from './views/group-v1412.js';
import { renderers as RV1413 } from './views/group-v1413.js';
import { renderers as RV1414 } from './views/group-v1414.js';
import { renderers as RV1416 } from './views/group-v1416.js';
import { renderers as RV1417 } from './views/group-v1417.js';
import { renderers as RV1418 } from './views/group-v1418.js';
import { renderers as RV1419 } from './views/group-v1419.js';
import { renderers as RV1420 } from './views/group-v1420.js';
import { renderers as RV1421 } from './views/group-v1421.js';
import { renderers as RV1422 } from './views/group-v1422.js';
import { renderers as RV1423 } from './views/group-v1423.js';
import { renderers as RV1424 } from './views/group-v1424.js';
import { renderers as RV1425 } from './views/group-v1425.js';
import { renderers as RV1426 } from './views/group-v1426.js';
import { renderers as RV1427 } from './views/group-v1427.js';
import { renderers as RV1428 } from './views/group-v1428.js';
import { renderers as RV1429 } from './views/group-v1429.js';
import { renderers as RV1430 } from './views/group-v1430.js';
import { renderers as RV1431 } from './views/group-v1431.js';
import { renderers as RV1433 } from './views/group-v1433.js';
import { renderers as RV1434 } from './views/group-v1434.js';
import { renderers as RV1436 } from './views/group-v1436.js';
import { renderers as RV1438 } from './views/group-v1438.js';
import { renderers as RV1439 } from './views/group-v1439.js';
import { renderers as RV1440 } from './views/group-v1440.js';
import { renderers as RV1441 } from './views/group-v1441.js';
import { renderers as RV1442 } from './views/group-v1442.js';
import { renderers as RV1443 } from './views/group-v1443.js';
import { renderers as RV1444 } from './views/group-v1444.js';
import { renderers as RV1445 } from './views/group-v1445.js';
import { renderers as RV1446 } from './views/group-v1446.js';
import { renderers as RV1447 } from './views/group-v1447.js';
import { renderers as RV1448 } from './views/group-v1448.js';
import { renderers as RV1449 } from './views/group-v1449.js';
import { renderers as RV1450 } from './views/group-v1450.js';
import { renderers as RV1451 } from './views/group-v1451.js';
import { renderers as RV1452 } from './views/group-v1452.js';
import { renderers as RV1453 } from './views/group-v1453.js';
import { renderers as RV1454 } from './views/group-v1454.js';
import { renderers as RV1455 } from './views/group-v1455.js';
import { renderers as RV1468 } from './views/group-v1468.js';
import { renderers as RV1469 } from './views/group-v1469.js';
import { renderers as RV1470 } from './views/group-v1470.js';
import { renderers as RV1471 } from './views/group-v1471.js';
import { renderers as RV1472 } from './views/group-v1472.js';
import { renderers as RV1473 } from './views/group-v1473.js';
import { renderers as RV1475 } from './views/group-v1475.js';
import { renderers as RV1476 } from './views/group-v1476.js';
import { renderers as RV1479 } from './views/group-v1479.js';
import { renderers as RV1480 } from './views/group-v1480.js';
import { renderers as RV1481 } from './views/group-v1481.js';
import { renderers as RV1482 } from './views/group-v1482.js';
import { renderers as RV1483 } from './views/group-v1483.js';
import { renderers as RV1484 } from './views/group-v1484.js';
import { renderers as RV1485 } from './views/group-v1485.js';
import { renderers as RV1486 } from './views/group-v1486.js';
import { renderers as RV1487 } from './views/group-v1487.js';
import { renderers as RV1488 } from './views/group-v1488.js';
import { renderers as RV1489 } from './views/group-v1489.js';
import { renderers as RV1490 } from './views/group-v1490.js';
import { renderers as RV1491 } from './views/group-v1491.js';
import { renderers as RV1492 } from './views/group-v1492.js';
import { renderers as RV1493 } from './views/group-v1493.js';
import { renderers as RV1494 } from './views/group-v1494.js';
import { renderers as RV1495 } from './views/group-v1495.js';
import { renderers as RV1496 } from './views/group-v1496.js';
import { renderers as RV1497 } from './views/group-v1497.js';
import { renderers as RV1498 } from './views/group-v1498.js';
import { renderers as RV1499 } from './views/group-v1499.js';
import { renderers as RV1570 } from './views/group-v1570.js';
import { renderers as RV1571 } from './views/group-v1571.js';
import { renderers as RV1572 } from './views/group-v1572.js';
import { renderers as RV1503, acceptFiles as AF1503 } from './views/group-v1503.js';
import { renderers as RV1502, acceptFiles as AF1502 } from './views/group-v1502.js';
import { renderers as RV1507, acceptFiles as AF1507 } from './views/group-v1507.js';
import { renderers as RV1511, acceptFiles as AF1511 } from './views/group-v1511.js';
import { renderers as RV1514, acceptFiles as AF1514 } from './views/group-v1514.js';
import { renderers as RV1506, acceptFiles as AF1506 } from './views/group-v1506.js';
import { renderers as RV1508, acceptFiles as AF1508 } from './views/group-v1508.js';
import { renderers as RV1512, acceptFiles as AF1512 } from './views/group-v1512.js';
import { renderers as RV1505 } from './views/group-v1505.js';
import { renderers as RV1601 } from './views/group-v1601.js';
import { renderers as RV1550 } from './views/group-v1550.js';
import { renderers as RV1548 } from './views/group-v1548.js';
import { renderers as RV1551 } from './views/group-v1551.js';
import { renderers as RV1546 } from './views/group-v1546.js';
import { renderers as RV1560 } from './views/group-v1560.js';
import { renderers as RV1555 } from './views/group-v1555.js';
import { renderers as RV1557 } from './views/group-v1557.js';
import { renderers as RV1558 } from './views/group-v1558.js';
import { renderers as RV1553 } from './views/group-v1553.js';
import { renderers as RV1562 } from './views/group-v1562.js';
import { renderers as RV1563 } from './views/group-v1563.js';
import { renderers as RV1552 } from './views/group-v1552.js';
import { renderers as RV1549 } from './views/group-v1549.js';
import { renderers as RV1559 } from './views/group-v1559.js';
import { renderers as RV1554 } from './views/group-v1554.js';
import { renderers as RV1560b } from './views/group-v1560b.js';
import { renderers as RV1561 } from './views/group-v1561.js';
import { renderers as RV1555b } from './views/group-v1555b.js';
import { renderers as RV1556 } from './views/group-v1556.js';
import { renderers as RV1550b } from './views/group-v1550b.js';
import { renderers as RV1564 } from './views/group-v1564.js';
import { renderers as RV1639 } from './views/group-v1639.js';
import { renderers as RV1640 } from './views/group-v1640.js';
import { renderers as RV1638, acceptFiles as AF1638 } from './views/group-v1638.js';
import { renderers as RV1637 } from './views/group-v1637.js';
import { renderers as RV1636, acceptFiles as AF1636 } from './views/group-v1636.js';
import { renderers as RV1655 } from './views/group-v1655.js';
import { renderers as RV1656 } from './views/group-v1656.js';
import { renderers as RV1657 } from './views/group-v1657.js';
import { renderers as RV1658 } from './views/group-v1658.js';
import { renderers as RV1659 } from './views/group-v1659.js';
import { renderers as RV1660 } from './views/group-v1660.js';
import { renderers as RV1697 } from './views/group-v1697.js';
import { renderers as RV1698, acceptFiles as AF1698 } from './views/group-v1698.js';
import { renderers as RV1699 } from './views/group-v1699.js';
import { renderers as RV1700 } from './views/group-v1700.js';
import { renderers as RV1701, acceptFiles as AF1701 } from './views/group-v1701.js';
import { renderers as RV1704 } from './views/group-v1704.js';
import { renderers as RV1705 } from './views/group-v1705.js';
import { renderers as RV1706 } from './views/group-v1706.js';
import { renderers as RV1708 } from './views/group-v1708.js';
import { renderers as RV1717 } from './views/group-v1717.js';
import { renderers as RV1769 } from './views/group-v1769.js';
import { renderers as RV1772 } from './views/group-v1772.js';
import { renderers as RV1843 } from './views/group-v1843.js';
import { renderers as RV1661 } from './views/group-v1661.js';
import { renderers as RV1662 } from './views/group-v1662.js';
import { renderers as RV1635 } from './views/group-v1635.js';
import { renderers as RV1634 } from './views/group-v1634.js';
import { renderers as RV1633 } from './views/group-v1633.js';
import { renderers as RV1632 } from './views/group-v1632.js';
import { renderers as RV1631 } from './views/group-v1631.js';
import { renderers as RV1630, acceptFiles as AF1630 } from './views/group-v1630.js';
import { renderers as RV1629 } from './views/group-v1629.js';
import { renderers as RV1546b } from './views/group-v1546b.js';
import { renderers as RV1603 } from './views/group-v1603.js';
import { renderers as RV1604, acceptFiles as AF1604 } from './views/group-v1604.js';
import { renderers as RV1602, acceptFiles as AF1602 } from './views/group-v1602.js';
import { renderers as RV1515, acceptFiles as AF1515 } from './views/group-v1515.js';
import { renderers as RV1516, acceptFiles as AF1516 } from './views/group-v1516.js';
import { renderers as RV1504 } from './views/group-v1504.js';
import { renderers as RV1510, acceptFiles as AF1510 } from './views/group-v1510.js';
import { renderers as RV1509, acceptFiles as AF1509 } from './views/group-v1509.js';
import { renderers as RV1513, acceptFiles as AF1513 } from './views/group-v1513.js';
import { renderers as RV1396 } from './views/group-v1396.js';
import { renderers as RV164 } from './views/group-v164.js';
import { renderers as RV165 } from './views/group-v165.js';
import { renderers as RV166 } from './views/group-v166.js';
import { renderers as RV167 } from './views/group-v167.js';
import { renderers as RV169 } from './views/group-v169.js';
import { renderers as RV173 } from './views/group-v173.js';
import { renderers as RV174 } from './views/group-v174.js';
import { renderers as RV175 } from './views/group-v175.js';
import { renderers as RV176 } from './views/group-v176.js';
import { renderers as RV177 } from './views/group-v177.js';
import { renderers as RV178 } from './views/group-v178.js';
import { renderers as RV179 } from './views/group-v179.js';
import { renderers as RV182 } from './views/group-v182.js';
import { renderers as RV180 } from './views/group-v180.js';
import { renderers as RV181 } from './views/group-v181.js';
import { renderers as RV149 } from './views/group-v149.js';
import { renderers as RV63, acceptFiles as AF63 } from './views/group-v63.js';
import { renderers as RB } from './views/group-b.js';
import { renderers as RPALINT, acceptFiles as AFPALINT } from './views/pa-lint.js';
import { META } from './lib/meta.js';
import { fetchJson, datasetStatus, stampDetail } from './lib/data.js';
import { isPrivateField } from './lib/private-fields.js';
import { createHomeFiles } from './views/home-files.js';
import { longDate as recordDate } from './lib/record-pick.js';
import { copyButton } from './lib/clipboard.js';
import { installKeyboard } from './lib/keyboard.js';
import { parseHash, patchHash, buildHash } from './lib/hash.js';
import { tileStatesItsOwnNotice } from './lib/own-notice.js';
import { loadSynonyms } from './lib/synonyms.js';
import { resolvePrompt, resolvePromptRanked, rankingQuery } from './lib/prompt.js';
// spec-v766: how strongly a query names a tile. Shared with mcp/tools.js so the
// two surfaces resolve a name the same way.
import { buildNameCounts, buildNameIndex, findNamed, nameMatch, namesInFull, mostSpecificNamed } from './lib/name-match.js';
// spec-v939/v940: the same "Related tools" picker the tool pages and the MCP
// server use, so all three surfaces name the same siblings.
import { buildRelatedIndex, pickRelated } from './lib/related.js';
import { corpusDesc, corpusOneLiner } from './lib/search-corpus.js';
import { queryCompute } from './lib/query-compute.js';
// spec-v753/v754: the generic prefill path -- reads the tile's own field
// registry so a plain-language query fills any tile, not just the 22 with a
// hand-written template.
import { queryFill, loadFields } from './lib/query-fill.js';
// spec-v760: the fallback field source for a tile with no MCP adapter, and so
// no shard in data/fields/. Reads what the tile actually rendered.
import { readDomFields } from './lib/dom-fields.js';
import { collapseLongNotes, foldRestatedNote, hoistIntroNote, mergeRepeatedAnswer } from './lib/long-note.js';
import { pageTitle } from './lib/page-title.js';
import { guardNonFinite } from './lib/output-guard.js';
// The patient-artifact dropzone UI (spec-v7 sec 3.1) was removed when
// Sophie pivoted to a clinical-staff-first wedge. The orphaned
// artifact-detect / artifact-route / artifact-handoff helpers were
// deleted in spec-v29 wave 29-2 (Group C/L).

const RENDERERS = { ...RA, ...RB, ...RC, ...RE, ...RF, ...RG, ...RH, ...RI, ...RJ, ...RKLMNO, ...RV5, ...RV6, ...RV7, ...RV8, ...RV9, ...RV10, ...RV11, ...RV12, ...RV13, ...RV14, ...RV15, ...RV16, ...RV17, ...RV18, ...RV19, ...RV20, ...RV21, ...RV22, ...RV23, ...RV24, ...RV25, ...RV26, ...RV27, ...RV28, ...RV29, ...RV30, ...RV31, ...RV32, ...RV33, ...RV34, ...RV35, ...RV36, ...RV37, ...RV38, ...RV39, ...RV40, ...RV117, ...RV118, ...RV119, ...RV120, ...RV121, ...RV122, ...RV123, ...RV124, ...RV125, ...RV126, ...RV127, ...RV128, ...RV129, ...RV130, ...RV131, ...RV132, ...RV133, ...RV134, ...RV135, ...RV136, ...RV137, ...RV138, ...RV139, ...RV140, ...RV141, ...RV142, ...RV143, ...RV144, ...RV145, ...RV146, ...RV147, ...RV148, ...RV149, ...RV151, ...RV152, ...RV153, ...RV154, ...RV155, ...RV156, ...RV158, ...RV159, ...RV160, ...RV161, ...RV163, ...RV164, ...RV165, ...RV166, ...RV167, ...RV169, ...RV173, ...RV174, ...RV175, ...RV176, ...RV177, ...RV178, ...RV179, ...RV182, ...RV180, ...RV181, ...RV185, ...RV186, ...RV187, ...RV188, ...RV189, ...RV190, ...RV191, ...RV192, ...RV193, ...RV194, ...RV195, ...RV196, ...RV197, ...RV198, ...RV199, ...RV200, ...RV201, ...RV202, ...RV203, ...RV204, ...RV205, ...RV206, ...RV207, ...RV208, ...RV209, ...RV210, ...RV211, ...RV212, ...RV213, ...RV214, ...RV215, ...RV216, ...RV217, ...RV218, ...RV219, ...RV220, ...RV221, ...RV222, ...RV223, ...RV224, ...RV225, ...RV226, ...RV227, ...RV228, ...RV229, ...RV230, ...RV231, ...RV232, ...RV233, ...RV234, ...RV235, ...RV236, ...RV237, ...RV238, ...RV239, ...RV240, ...RV241, ...RV242, ...RV243, ...RV244, ...RV245, ...RV246, ...RV247, ...RV248, ...RV249, ...RV250, ...RV251, ...RV252, ...RV253, ...RV254, ...RV255, ...RV256, ...RV257, ...RV258, ...RV260, ...RV261, ...RV262, ...RV263, ...RV265, ...RV266, ...RV267, ...RV268, ...RV269, ...RV270, ...RV271, ...RV272, ...RV273, ...RV274, ...RV275, ...RV276, ...RV277, ...RV278, ...RV279, ...RV280, ...RV281, ...RV292, ...RV294, ...RV295, ...RV296, ...RV297, ...RV298, ...RV299, ...RV300, ...RV301, ...RV302, ...RV303, ...RV304, ...RV305, ...RV306, ...RV307, ...RV308, ...RV309, ...RV310, ...RV311, ...RV312, ...RV313, ...RV314, ...RV315, ...RV316, ...RV317, ...RV318, ...RV319, ...RV320, ...RV321, ...RV322, ...RV323, ...RV324, ...RV325, ...RV326, ...RV327, ...RV328, ...RV329, ...RV330, ...RV331, ...RV332, ...RV333, ...RV334, ...RV335, ...RV336, ...RV337, ...RV338, ...RV339, ...RV340, ...RV341, ...RV342, ...RV343, ...RV344, ...RV345, ...RV346, ...RV347, ...RV348, ...RV349, ...RV350, ...RV351, ...RV352, ...RV353, ...RV354, ...RV355, ...RV356, ...RV357, ...RV358, ...RV359, ...RV360, ...RV361, ...RV362, ...RV363, ...RV364, ...RV365, ...RV366, ...RV367, ...RV368, ...RV369, ...RV370, ...RV371, ...RV372, ...RV373, ...RV374, ...RV375, ...RV376, ...RV377, ...RV378, ...RV379, ...RV380, ...RV381, ...RV382, ...RV383, ...RV384, ...RV385, ...RV386, ...RV387, ...RV388, ...RV389, ...RV390, ...RV391, ...RV393, ...RV394, ...RV395, ...RV396, ...RV397, ...RV398, ...RV399, ...RV400, ...RV401, ...RV402, ...RV403, ...RV404, ...RV405, ...RV406, ...RV407, ...RV408, ...RV409, ...RV410, ...RV411, ...RV412, ...RV413, ...RV414, ...RV415, ...RV416, ...RV417, ...RV418, ...RV419, ...RV420, ...RV421, ...RV422, ...RV423, ...RV424, ...RV425, ...RV426, ...RV427, ...RV428, ...RV429, ...RV430, ...RV431, ...RV432, ...RV433, ...RV434, ...RV435, ...RV436, ...RV437, ...RV438, ...RV439, ...RV440, ...RV441, ...RV442, ...RV443, ...RV444, ...RV445, ...RV446, ...RV447, ...RV448, ...RV449, ...RV450, ...RV451, ...RV452, ...RV454, ...RV455, ...RV456, ...RV457, ...RV458, ...RV459, ...RV460, ...RV461, ...RV462, ...RV463, ...RV464, ...RV465, ...RV466, ...RV467, ...RV468, ...RV469, ...RV470, ...RV471, ...RV472, ...RV473, ...RV474, ...RV475, ...RV476, ...RV477, ...RV478, ...RV479, ...RV480, ...RV481, ...RV482, ...RV483, ...RV484, ...RV485, ...RV486, ...RV487, ...RV488, ...RV489, ...RV490, ...RV491, ...RV492, ...RV493, ...RV494, ...RV495, ...RV496, ...RV497, ...RV498, ...RV499, ...RV500, ...RV501, ...RV502, ...RV503, ...RV504, ...RV505, ...RV506, ...RV508, ...RV509, ...RV510, ...RV511, ...RV512, ...RV513, ...RV514, ...RV515, ...RV516, ...RV517, ...RV518, ...RV519, ...RV520, ...RV521, ...RV522, ...RV523, ...RV525, ...RV524, ...RV526, ...RV527, ...RV528, ...RV529, ...RV530, ...RV531, ...RV532, ...RV533, ...RV534, ...RV535, ...RV536, ...RV537, ...RV538, ...RV539, ...RV540, ...RV541, ...RV542, ...RV543, ...RV544, ...RV545, ...RV546, ...RV547, ...RV548, ...RV549, ...RV550, ...RV551, ...RV552, ...RV553, ...RV554, ...RV555, ...RV556, ...RV557, ...RV558, ...RV559, ...RV560, ...RV561, ...RV562, ...RV563, ...RV564, ...RV565, ...RV566, ...RV567, ...RV568, ...RV569, ...RV570, ...RV571, ...RV572, ...RV573, ...RV574, ...RV575, ...RV576, ...RV577, ...RV578, ...RV579, ...RV580, ...RV581, ...RV582, ...RV583, ...RV584, ...RV585, ...RV586, ...RV587, ...RV588, ...RV589, ...RV590, ...RV591, ...RV592, ...RV593, ...RV594, ...RV595, ...RV596, ...RV597, ...RV598, ...RV599, ...RV600, ...RV601, ...RV602, ...RV603, ...RV604, ...RV605, ...RV606, ...RV607, ...RV608, ...RV609, ...RV610, ...RV611, ...RV612, ...RV613, ...RV614, ...RV615, ...RV616, ...RV617, ...RV618, ...RV638, ...RV639, ...RV640, ...RV641, ...RV642, ...RV643, ...RV644, ...RV645, ...RV646, ...RV647, ...RV648, ...RV649, ...RV650, ...RV651, ...RV652, ...RV653, ...RV654, ...RV655, ...RV656, ...RV657, ...RV658, ...RV659, ...RV660, ...RV661, ...RV662, ...RV663, ...RV664, ...RV665, ...RV666, ...RV667, ...RV668, ...RV669, ...RV670, ...RV671, ...RV672, ...RV673, ...RV674, ...RV675, ...RV676, ...RV677, ...RV678, ...RV679, ...RV680, ...RV681, ...RV682, ...RV683, ...RV684, ...RV685, ...RV686, ...RV687, ...RV688, ...RV689, ...RV690, ...RV691, ...RV692, ...RV693, ...RV694, ...RV695, ...RV696, ...RV698, ...RV699, ...RV700, ...RV701, ...RV702, ...RV703, ...RV704, ...RV705, ...RV706, ...RV707, ...RV708, ...RV709, ...RV710, ...RV711, ...RV712, ...RV713, ...RV714, ...RV715, ...RV716, ...RV717, ...RV718, ...RV719, ...RV720, ...RV721, ...RV722, ...RV723, ...RV724, ...RV725, ...RV726, ...RV727, ...RV728, ...RV729, ...RV730, ...RV731, ...RV732, ...RV733, ...RV734, ...RV735, ...RV737, ...RV738, ...RV739, ...RV740, ...RV773, ...RV774, ...RV775, ...RV776, ...RV777, ...RV778, ...RV779, ...RV780, ...RV781, ...RV782, ...RV783, ...RV784, ...RV785, ...RV786, ...RV787, ...RV788, ...RV789, ...RV790, ...RV791, ...RV792, ...RV793, ...RV794, ...RV795, ...RV796, ...RV797, ...RV798, ...RV799, ...RV800, ...RV801, ...RV802, ...RV803, ...RV804, ...RV805, ...RV806, ...RV807, ...RV808, ...RV809, ...RV810, ...RV811, ...RV812, ...RV813, ...RV814, ...RV815, ...RV816, ...RV817, ...RV818, ...RV819, ...RV820, ...RV821, ...RV822, ...RV823, ...RV824, ...RV825, ...RV826, ...RV827, ...RV828, ...RV829, ...RV830, ...RV831, ...RV832, ...RV833, ...RV834, ...RV835, ...RV836, ...RV837, ...RV838, ...RV839, ...RV840, ...RV841, ...RV842, ...RV843, ...RV844, ...RV845, ...RV846, ...RV847, ...RV848, ...RV849, ...RV850, ...RV851, ...RV852, ...RV853, ...RV854, ...RV855, ...RV856, ...RV857, ...RV858, ...RV859, ...RV860, ...RV861, ...RV862, ...RV863, ...RV864, ...RV865, ...RV866,
  ...RV867,
  ...RV868,
  ...RV869,
  ...RV870,
  ...RV872,
  ...RV873,
  ...RV874,
  ...RV875,
  ...RV876,
  ...RV877,
  ...RV878,
  ...RV879,
  ...RV880,
  ...RV881,
  ...RV882,
  ...RV883,
  ...RV884,
  ...RV885,
  ...RV886,
  ...RV887,
  ...RV888,
  ...RV889,
  ...RV890,
  ...RV891,
  ...RV892,
  ...RV894,
  ...RV895,
  ...RV896,
  ...RV897,
  ...RV898,
  ...RV899,
  ...RV900,
  ...RV901,
  ...RV902,
  ...RV903,
  ...RV905,
  ...RV906, ...RV907, ...RV908, ...RV909, ...RV910, ...RV911, ...RV912, ...RV916, ...RV917, ...RV918, ...RV919, ...RV920, ...RV921, ...RV922, ...RV923, ...RV924, ...RV925, ...RV927, ...RV928, ...RV932, ...RV958, ...RV960, ...RV1061, ...RV1062, ...RV1240, ...RV1241, ...RV1242, ...RV1243, ...RV1400, ...RV1389, ...RV1393, ...RV1397, ...RV1395, ...RV1390, ...RV1391, ...RV1392, ...RV1394, ...RV1399, ...RV1398, ...RV1401, ...RV1396, ...RV1412, ...RV1413, ...RV1414, ...RV1416, ...RV1417, ...RV1418, ...RV1419, ...RV1420, ...RV1421, ...RV1422, ...RV1423, ...RV1424, ...RV1425, ...RV1426, ...RV1427, ...RV1428, ...RV1429, ...RV1430, ...RV1431, ...RV1433, ...RV1434, ...RV1436, ...RV1438, ...RV1439, ...RV1440, ...RV1441, ...RV1442, ...RV1443, ...RV1444, ...RV1445, ...RV1446, ...RV1447, ...RV1448, ...RV1449, ...RV1450, ...RV1451, ...RV1452, ...RV1453, ...RV1454, ...RV1455, ...RV1468, ...RV1469, ...RV1470, ...RV1471, ...RV1472, ...RV1473, ...RV1475, ...RV1476, ...RV1479, ...RV1480, ...RV1481, ...RV1482, ...RV1483, ...RV1484, ...RV1485, ...RV1486, ...RV1487, ...RV1488, ...RV1489, ...RV1490, ...RV1491, ...RV1492, ...RV1493, ...RV1494, ...RV1495, ...RV1496, ...RV1497, ...RV1498, ...RV1499, ...RV1570, ...RV1571, ...RV1572, ...RV1503, ...RV1502, ...RV1507, ...RV1511, ...RV1514, ...RV1506, ...RV1508, ...RV1512, ...RV1505, ...RV1515, ...RV1516, ...RV1504, ...RV1510, ...RV1509, ...RV1513, ...RV1601, ...RV1550, ...RV1548, ...RV1551, ...RV1546, ...RV1560, ...RV1555, ...RV1557, ...RV1558, ...RV1553, ...RV1562, ...RV1563, ...RV1552, ...RV1549, ...RV1559, ...RV1554, ...RV1560b, ...RV1561, ...RV1555b, ...RV1556, ...RV1550b, ...RV1564, ...RV1546b, ...RV1602, ...RV1603, ...RV1604, ...RV1629, ...RV1630, ...RV1631, ...RV1632, ...RV1633, ...RV1634, ...RV1635, ...RV1636, ...RV1637, ...RV1638, ...RV1639, ...RV1640, ...RV1655, ...RV1656, ...RV1657, ...RV1658, ...RV1659, ...RV1660, ...RV1661, ...RV1662, ...RV1697, ...RV1698, ...RV1699, ...RV1700, ...RV1701, ...RV1704, ...RV1705, ...RV1706, ...RV1708, ...RV1717, ...RV1769, ...RV1772, ...RV1843, ...RV63, ...RPALINT };

// ----- Utility registry ----------------------------------------------------
// Source of truth for routes, names, group, audiences, and clinical flag.
// Group letters: A Codes, B Pricing, C Patient Tools, D Provider Lookup,
// E Clinical Math, F Medication, G Scoring, H Workflow.

const UTILITIES = [
  // Group A: Code Lookup
  // spec-v29 wave 29-2: 19 Group A code-reference lookups removed
  // (icd10, hcpcs, cpt, ndc, pos-codes, modifier-codes, revenue-codes,
  // carc, rarc, hcpcs-mod, pos-lookup, tob-decode, rev-table, nubc-codes,
  // drg-lookup, apc-lookup, pcs-lookup, rxnorm-lookup, ndc-rxnorm).
  // Their URL hashes route to the home view with a removed-note via
  // REMOVED_V29_IDS below. Surviving Group A calculators (em-time,
  // ndc-convert) live below in the v5 block.
  // Group B: Billing & Reimbursement (spec-v77 charter / spec-v78 program).
  // The MPFS reimbursement engine: what Medicare actually pays a professional
  // line after every reduction. Deterministic, cited, integer-cents money;
  // input-or-bundled-data (doctrine clause 2). views/group-b.js, lib/billing-v78.js.
  { id: 'rvu-payment', name: 'MPFS Allowed Amount (RVU x GPCI x CF)', group: 'B', audiences: ['billers'], clinical: false },
  { id: 'mppr', name: 'Multiple-Procedure Payment Reduction (MPPR)', group: 'B', audiences: ['billers'], clinical: false },
  { id: 'bilateral-pay', name: 'Bilateral (Modifier 50) Payment by Indicator', group: 'B', audiences: ['billers'], clinical: false },
  { id: 'multi-surgeon-pay', name: 'Assistant / Co- / Team-Surgeon Payment', group: 'B', audiences: ['billers'], clinical: false },
  { id: 'asp-payment', name: 'Medicare Part B Drug Payment (ASP)', group: 'B', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'sequestration-adjust', name: 'Medicare 2% Sequestration Adjustment', group: 'B', audiences: ['billers'], clinical: false },
  // spec-v79: claim edits & modifier logic. v78 prices the line; these five
  // decide whether it survives. No NCCI PTP / MUE table ships (doctrine clause 2):
  // the indicator / MUE value is a user input, so the tool is never silently
  // stale. views/group-b.js, lib/billing-v79.js.
  { id: 'ncci-ptp', name: 'NCCI Edit & Modifier-Bypass Checker', group: 'B', audiences: ['coders', 'billers'], clinical: false },
  { id: 'mue-check', name: 'MUE Units Adjudication (MAI 1/2/3)', group: 'B', audiences: ['coders', 'billers'], clinical: false },
  { id: 'modifier-x-selector', name: 'Modifier 59 vs XE/XS/XP/XU Selector', group: 'B', audiences: ['coders', 'billers'], clinical: false },
  { id: 'global-period', name: 'Global Surgery Period & Required Modifier', group: 'B', audiences: ['coders', 'billers'], clinical: false },
  { id: 'modifier-order', name: 'Pricing vs Informational Modifier Order', group: 'B', audiences: ['coders', 'billers'], clinical: false },
  // spec-v80: E/M & time-based coding, completed. The office em-time/em-mdm
  // tiles only do 99202-99215; these six extend MDM leveling to every setting
  // and add the time-unit codes (critical care, prolonged, therapy 8-minute,
  // anesthesia). Setting/payer forks are explicit; CPT descriptors and ASA base
  // units are user inputs (doctrine clause 2). views/group-b.js, lib/billing-v80.js.
  { id: 'em-mdm-2023', name: 'E/M MDM Level by Setting (2023, all places of service)', group: 'B', audiences: ['coders', 'billers', 'clinicians'], clinical: false },
  { id: 'critical-care-time', name: 'Critical Care Time (99291 + 99292 Units)', group: 'B', audiences: ['coders', 'billers', 'clinicians'], clinical: false },
  { id: 'split-shared', name: 'Split / Shared Visit & FS Modifier', group: 'B', audiences: ['coders', 'billers', 'clinicians'], clinical: false },
  { id: 'prolonged-services', name: 'Prolonged Services (99417 / G2212 Units)', group: 'B', audiences: ['coders', 'billers'], clinical: false },
  { id: 'therapy-units', name: 'Therapy Units (8-Minute Rule vs Rule of Eights)', group: 'B', audiences: ['coders', 'billers'], clinical: false },
  { id: 'anesthesia-units', name: 'Anesthesia Units (Base + Time + Modifying x CF)', group: 'B', audiences: ['billers', 'coders'], clinical: false },
  { id: 'ndc-hcpcs-units', name: 'HCPCS Drug Billing Units (Dose -> Units)', group: 'B', audiences: ['billers', 'coders'], clinical: false },
  { id: 'drug-wastage', name: 'Drug Wastage (JW / JZ Units, Single-Dose Vial)', group: 'B', audiences: ['billers', 'coders'], clinical: false },
  { id: 'infusion-hierarchy', name: 'Infusion Hierarchy (Initial Code Picker, 96360-96379)', group: 'B', audiences: ['coders', 'billers'], clinical: false },
  // spec-v83: claim integrity & facility payment -- the program's sixth and
  // final feature spec. Four validators catch a bad NPI/MBI/ICD-10 or an
  // out-of-balance 835 before the clearinghouse rejects it; two pricers compute
  // the UB-04 (DRG/APC) facility side the v78 professional engine doesn't.
  // Validators verify format/structure only; pricers read bundled weights but
  // take rates as inputs (doctrine clause 2). views/group-b.js, lib/billing-v83.js.
  { id: 'npi-validate', name: 'NPI Luhn Check-Digit Validator / Generator', group: 'B', audiences: ['billers', 'coders', 'credentialing'], clinical: false },
  { id: 'mbi-validate', name: 'Medicare Beneficiary Identifier (MBI) Format Validator', group: 'B', audiences: ['billers', 'front-desk'], clinical: false },
  { id: 'icd10-validate', name: 'ICD-10-CM Structural & Specificity Checker', group: 'B', audiences: ['coders', 'billers'], clinical: false },
  { id: 'era-balance', name: '835 / EOB Remittance Balancing', group: 'B', audiences: ['billers', 'posting'], clinical: false },
  // spec-v936: 'billers' is the hub key; 'facility-billing' and 'coders' name no hub, so
  // without it this tile reached no audience page at all.
  { id: 'drg-payment', name: 'IPPS DRG Payment Estimate', group: 'B', audiences: ['billers', 'facility-billing', 'coders'], clinical: false },
  { id: 'apc-payment', name: 'OPPS APC Payment Estimate', group: 'B', audiences: ['billers', 'facility-billing', 'coders'], clinical: false },
  // Group C: Patient Bill and Insurance Tools
  // spec-v29 wave 29-2: 12 Group C patient-literacy / eligibility tiles
  // removed (decoder, insurance, eob-decoder, no-surprises,
  // insurance-card, abn-explainer, msn-decoder, idr-eligibility,
  // birthday-rule, cobra-timeline, medicare-enrollment, aca-sep). Their
  // URL hashes route to the home view with a removed-note via
  // REMOVED_V29_IDS below. Survivors: appeal-letter, hipaa-roa
  // (workflow generators per spec-v29 sec 10 open question 1).
  { id: 'appeal-letter', name: 'Appeal Letter Generator', group: 'C', audiences: ['patients'], clinical: false },
  { id: 'hipaa-roa', name: 'HIPAA Right of Access Request Generator', group: 'C', audiences: ['patients'], clinical: false },
  // spec-v63 Part B: ops-deadline calculators (compute through lib/deadline.js).
  { id: 'appeal-deadline', name: 'Medicare Appeal-Level Deadline Calculator', group: 'C', audiences: ['billers', 'patients'], clinical: false },
  { id: 'timely-filing', name: 'Claim Timely-Filing Deadline', group: 'C', audiences: ['billers'], clinical: false },
  { id: 'pa-turnaround', name: 'Prior-Authorization Decision-Deadline Clock', group: 'C', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'partd-coverage-clock', name: 'Part D Coverage Decision Clock', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'partd-appeal-ladder', name: 'Part D Appeal Ladder', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'ma-org-determination-clock', name: 'Medicare Advantage Coverage Decision Clock', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'ma-appeal-ladder', name: 'Medicare Advantage Appeal Ladder', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'erisa-claim-clock', name: 'Employer Plan Claim and Appeal Clock (ERISA)', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'aca-external-review-clock', name: 'External Review Clock (Marketplace and Employer Plans)', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'medicaid-appeal-clock', name: 'Medicaid Managed Care Appeal Clock', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'qio-discharge-appeal-clock', name: 'Medicare Fast Appeal Clock (QIO)', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'partb-late-penalty', name: 'Part B Late Enrollment Penalty', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'partd-late-penalty', name: 'Part D Late Enrollment Penalty', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'cobra-clock', name: 'COBRA Deadlines and End Date', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'parta-premium', name: 'Part A Premium and Late Increase', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'medicare-enrollment-window', name: 'Medicare Enrollment Window and Start Date', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'aca-sep-window', name: 'Marketplace Special Enrollment Window', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'medicaid-work-requirement-check', name: 'Medicaid Work Requirement Check', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'medicare-ffs-pa-required', name: 'Does Original Medicare Require Prior Authorization?', group: 'Q', audiences: ['billers', 'clinicians', 'patients'], clinical: false },
  { id: 'auth-runout', name: 'Authorization Run-Out and Renewal Date', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'auth-units-request', name: 'Authorization Units to Request', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'quantity-limit-check', name: 'Quantity Limit Check', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'part-b-drug-coinsurance', name: 'What Will I Pay for a Part B Drug?', group: 'C', audiences: ['patients', 'billers'], clinical: false },
  { id: 'fpl-percent', name: 'Federal Poverty Level Percent', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'premium-tax-credit', name: 'Premium Tax Credit Estimate', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'employer-coverage-affordability', name: 'Employer Coverage Affordability Test', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'irmaa', name: 'Medicare IRMAA', group: 'Q', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'partd-year-cost', name: 'Part D Drug Cost Through the Year', group: 'Q', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'm3p-monthly-bill', name: 'Medicare Prescription Payment Plan Bill', group: 'Q', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'copay-card-runout', name: 'Copay Card Run-Out and Accumulator Impact', group: 'Q', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'partd-mfp-price-check', name: 'Medicare Negotiated Drug Price Check', group: 'Q', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'agb-percentage', name: 'Amounts Generally Billed (AGB) Percentage', group: 'C', audiences: ['billers', 'patients'], clinical: false },
  { id: 'fap-collection-clock', name: 'Collection Action Timeline (501(r))', group: 'C', audiences: ['billers', 'patients'], clinical: false },
  { id: 'fap-discount', name: 'Financial Assistance Discount (Sliding Scale)', group: 'C', audiences: ['billers', 'patients'], clinical: false },
  { id: 'gfe-deadline', name: 'Good Faith Estimate Deadline', group: 'C', audiences: ['billers', 'patients'], clinical: false },
  { id: 'ppdr-eligibility', name: 'Patient-Provider Dispute Eligibility', group: 'C', audiences: ['billers', 'patients'], clinical: false },
  { id: 'vial-rounding', name: 'Dose Rounding to Whole Vials', group: 'Q', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'chair-day-planner', name: 'Infusion Chair Day Planner', group: 'Q', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'substitution-check', name: 'Can This Product Be Substituted? (Orange Book and Purple Book)', group: 'Q', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'rate-escalation-schedule', name: 'Infusion Rate Escalation Schedule', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'dose-calendar', name: 'Loading and Maintenance Dose Calendar', group: 'Q', audiences: ['clinicians', 'patients'], clinical: false },
  { id: 'mpr-gap-days', name: 'Adherence: PDC, MPR and Gap Days', group: 'Q', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'med-sync-plan', name: 'Medication Synchronization Short Fills', group: 'Q', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'pdc-star', name: 'Part D Adherence (PDC, Star Method)', group: 'Q', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'adherence-outreach-list', name: 'Adherence Outreach List (Who Can Still Reach 80%)', group: 'Q', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'imid-rems-fill-window', name: 'Lenalidomide REMS Fill Window', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'step-therapy-history', name: 'Step Therapy History Check', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'pa-criteria-checklist', name: 'Payer Criteria Checklist', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'pa-metrics-compare', name: 'Payer Prior Authorization Report Check', group: 'Q', audiences: ['billers', 'clinicians', 'patients'], clinical: false },
  { id: 'payer-policy-diff', name: 'What Changed in This Payer Policy?', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'magi-household', name: 'Medicaid MAGI Household and Income', group: 'C', audiences: ['billers', 'patients'], clinical: false },
  { id: '340b-entity-eligibility', name: '340B Hospital Eligibility', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: '340b-orphan-exclusion', name: '340B Orphan Drug Exclusion', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: '340b-patient-check', name: '340B Patient Definition Check', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: '340b-rx-match', name: '340B Prescription-to-Encounter Match', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: '340b-duplicate-discount', name: '340B Duplicate Discount and Claim Identifiers', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: '340b-ceiling-price', name: '340B Ceiling Price and Unit Rebate Amount', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'mfp-refund-check', name: 'Negotiated-Price Refund Check (Pharmacy)', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'mfp-refund-reconcile', name: 'Negotiated-Price Refund Reconciliation (Pharmacy, 835 Files)', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'pbm-reimbursement-check', name: 'PBM Reimbursement Check', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'nadac-margin', name: 'Pharmacy Margin Against NADAC', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'pharmacy-spread-check', name: 'Pharmacy Spread Check: Claims Against NADAC', group: 'Q', audiences: ['billers'], clinical: false },
  { id: 'medicaid-ura', name: 'Medicaid Unit Rebate Amount', group: 'B', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'ipledge-dispense-window', name: 'iPLEDGE Dispense Window (Isotretinoin)', group: 'Q', audiences: ['clinicians', 'patients'], clinical: false },
  { id: 'lcd-diagnosis-check', name: 'Does This Diagnosis Support This Code Under the LCD?', group: 'Q', audiences: ['billers', 'coders'], clinical: false },
  { id: 'part-b-or-d', name: 'Medicare Part B or Part D for This Drug?', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'which-appeal-path', name: 'Which Appeal Rules Apply?', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'itemized-bill-check', name: 'Check My Hospital Bill Against Its Posted Prices', group: 'C', audiences: ['patients', 'billers'], clinical: false },
  { id: 'carin-eob-reader', name: 'Read My Health Insurance Claims File', group: 'C', audiences: ['patients', 'billers'], clinical: false },
  { id: 'preventive-owed', name: 'Preventive Services Covered at $0 (USPSTF and HRSA Women\'s Lists)', group: 'C', audiences: ['patients', 'clinicians'], clinical: false },
  { id: 'preventive-cost-share-check', name: 'Should I Have Paid for This Preventive Care?', group: 'C', audiences: ['patients', 'billers'], clinical: false },
  { id: 'hsa-predeductible-check', name: 'HSA Safe Harbors: What Can Be Covered Before the Deductible?', group: 'C', audiences: ['patients', 'billers'], clinical: false },
  { id: 'dpc-hsa-check', name: 'Does My Direct Primary Care Plan Keep HSA Eligibility?', group: 'C', audiences: ['patients', 'billers'], clinical: false },
  { id: 'ma-criteria-check', name: 'Was This Medicare Advantage Denial Allowed to Use These Criteria?', group: 'C', audiences: ['patients', 'billers'], clinical: false },
  { id: 'bi-summary', name: 'Benefits Investigation Cost Summary', group: 'Q', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'site-of-care-compare', name: 'Cost by Site of Care', group: 'Q', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'appeal-worklist', name: 'Appeal Worklist by Deadline', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'x12-835-reader', name: 'X12 835 Remittance Reader', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'x12-837-check', name: 'X12 837 Claim File Check', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'x12-271-reader', name: 'X12 271 Eligibility Response Reader', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'x12-277-reader', name: 'X12 277 Claim Status Reader', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'x12-999-reader', name: 'X12 999 Acknowledgment Reader', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'x12-278-reader', name: 'X12 278 Prior Authorization Response Reader', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'hpt-price-compare', name: 'Compare One Service Across Hospital Price Files', group: 'P', audiences: ['billers', 'patients'], clinical: false },
  { id: 'hpt-file-check', name: 'Hospital Price Transparency File Check', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'pas-bundle-check', name: 'Prior Authorization FHIR Bundle Check (Da Vinci)', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'tic-file-check', name: 'Insurer Price File (Transparency in Coverage) Check', group: 'P', audiences: ['billers', 'patients'], clinical: false },
  { id: 'claims-pct-medicare', name: 'Claims Paid as a Percent of Medicare', group: 'P', audiences: ['billers'], clinical: false },
  { id: 'tic-rate-lookup', name: 'Find Negotiated Rates in an Insurer Price File', group: 'P', audiences: ['billers', 'patients'], clinical: false },
  { id: 'denial-pattern-report', name: 'Denial Pattern Report', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'underpayment-check', name: 'Paid Below Contract Check', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'therapy-cost-compare', name: 'Annual Therapy Cost Comparison', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'budget-impact-pmpm', name: 'Budget Impact Per Member Per Month', group: 'Q', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'inr-variability', name: 'INR Variability (Fihn Variance Growth Rate)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'medrec-discrepancy-rate', name: 'Medication Reconciliation Discrepancy Rate (CBE 2456)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'partd-redetermination-request', name: 'Part D Redetermination Request Letter', group: 'C', audiences: ['patients', 'billers', 'clinicians'], clinical: false },
  { id: 'erisa-appeal-letter', name: 'ERISA Appeal Letter (Employer Coverage)', group: 'C', audiences: ['patients', 'billers', 'clinicians'], clinical: false },
  { id: 'ma-reconsideration-request', name: 'Medicare Advantage Reconsideration Request Letter', group: 'C', audiences: ['patients', 'billers', 'clinicians'], clinical: false },
  { id: 'external-review-request', name: 'External Review Request Letter', group: 'C', audiences: ['patients', 'billers', 'clinicians'], clinical: false },
  { id: 'medicaid-hearing-request', name: 'Medicaid Appeal or Fair Hearing Request Letter', group: 'C', audiences: ['patients', 'billers', 'clinicians'], clinical: false },
  { id: 'partd-exception-request', name: 'Part D Exception Request Letter', group: 'C', audiences: ['clinicians', 'billers', 'patients'], clinical: false },
  { id: 'medical-necessity-letter', name: 'Letter of Medical Necessity (Drug)', group: 'C', audiences: ['clinicians', 'billers', 'patients'], clinical: false },
  { id: 'denial-next-step', name: 'Denial Next Step and Deadline', group: 'P', audiences: ['billers', 'coders'], clinical: false },
  { id: 'home-health-cert-clock', name: 'Home Health Certification and OASIS Clock', group: 'H', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'dme-rental-clock', name: 'DME Capped Rental and Oxygen Clock', group: 'H', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'irf-compliance-clock', name: 'Inpatient Rehabilitation Timing Check', group: 'H', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'mcsn-appeal-rights', name: 'Inpatient-to-Observation Appeal Rights (MCSN)', group: 'H', audiences: ['clinicians', 'billers', 'patients'], clinical: false },
  { id: 'compounding-bud', name: 'Compounded Preparation Beyond-Use Date', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'extra-help-msp-screen', name: 'Extra Help and Medicare Savings Program Screen', group: 'C', audiences: ['billers', 'patients', 'clinicians'], clinical: false },
  { id: 'hospice-aggregate-cap', name: 'Hospice Aggregate Cap', group: 'H', audiences: ['billers', 'clinicians'], clinical: false },
  { id: 'im-notice-timing', name: 'Important Message from Medicare Timing', group: 'H', audiences: ['clinicians', 'billers', 'patients'], clinical: false },
  { id: 'cs-refill-validity', name: 'Controlled-Substance Refills Left', group: 'Q', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'c2-fill-deadlines', name: 'C-II Partial Fill and Emergency Deadlines', group: 'Q', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'c2-multiple-rx-series', name: 'Multiple C-II Prescriptions Check', group: 'Q', audiences: ['clinicians', 'billers'], clinical: false },
  { id: 'days-supply', name: 'Days Supply Calculator', group: 'Q', audiences: ['clinicians', 'billers', 'patients'], clinical: false },
  { id: 'alligation', name: 'Alligation (Mixing Strengths to a Target)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'dilution-c1v1', name: 'Dilution and Stock Solutions (C1V1)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'serial-dilution', name: 'Serial Dilution Plan', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'min-weighable-quantity', name: 'Minimum Weighable Quantity and Percent Error', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'aliquot-method', name: 'Aliquot Method (Solid or Liquid)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'specific-gravity', name: 'Density, Specific Gravity and Weight-to-Volume', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'api-potency-adjust', name: 'Weight to Weigh After Assay and Water Correction', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'tablet-powder-source', name: 'Crushed Tablets as a Drug Source', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'buffer-ph', name: 'Buffer pH and Composition (Henderson-Hasselbalch)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'percent-ionized', name: 'Percent Ionized at a pH', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'dropper-calibration', name: 'Dropper Calibration and Dose in Drops', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'suppository-displacement', name: 'Suppository and Molded-Form Displacement', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'capsule-fill', name: 'Capsule Fill Weight and Diluent', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'formula-scale', name: 'Reduce or Enlarge a Master Formula', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'molecular-weight', name: 'Molecular Weight From a Formula', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'salt-base-factor', name: 'Salt, Base and Hydrate Conversion Factor', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'meq-mmol-mg', name: 'Milligrams, Millimoles, Milliequivalents and Milliosmoles', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'ethanol-proof', name: 'Alcohol Proof, Proof Gallons and Dilution', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'apothecary-household-measures', name: 'Apothecary, Avoirdupois and Household Measures', group: 'Q', audiences: ['clinicians', 'educators', 'patients'], clinical: false },
  { id: 'isotonicity-e-value', name: 'Isotonicity by E-Value (NaCl Equivalent)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'isotonicity-freezing-point', name: 'Isotonicity by Freezing-Point Depression', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'hlb-blend', name: 'Emulsifier Blend for a Required HLB (Griffin)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'compound-copy-check', name: 'Is a Compounded Drug Essentially a Copy? (503A)', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'compound-anticipatory-limit', name: 'Anticipatory Compounding Limit (503A)', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'reconstitution-concentration', name: 'Reconstitution: Powder Volume and Resulting Strength', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'admixture-concentration', name: 'What Is Actually in the Bag (Admixture Strength)', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'iv-label-rate-check', name: 'IV Order Against the Label: Speed and Strength', group: 'Q', audiences: ['clinicians'], clinical: true },
  { id: 'iv-phosphate-order-check', name: 'IV Phosphate Order Against the Label', group: 'Q', audiences: ['clinicians'], clinical: true },
  { id: 'lipid-emulsion-dose-check', name: 'Lipid Emulsion Dose and Rate Against the Label', group: 'Q', audiences: ['clinicians'], clinical: true },
  { id: 'pn-amino-acid-order', name: 'PN Amino Acids: Dose, Nitrogen, Volume and Cysteine', group: 'Q', audiences: ['clinicians'], clinical: true },
  { id: 'cleanroom-class-check', name: 'Cleanroom Particle Count and Microbial Sample (FDA Table)', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'room-air-changes', name: 'Air Changes per Hour and Clearance Time', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'pn-aluminum-load', name: 'Aluminum in a PN Order', group: 'Q', audiences: ['clinicians'], clinical: true },
  { id: 'pn-calcium-phosphate-check', name: 'Calcium and Phosphate Concentrations in a PN Bag', group: 'Q', audiences: ['clinicians'], clinical: true },
  { id: 'pn-order-summary', name: 'PN Order Summary per Kilogram', group: 'Q', audiences: ['clinicians'], clinical: true },
  { id: 'premixed-pn-rate-check', name: 'Premixed PN Bag Against Its Label Maximum', group: 'Q', audiences: ['clinicians'], clinical: true },
  { id: 'pn-micronutrient-volume', name: 'PN Trace Elements and Pediatric Multivitamin by Weight', group: 'Q', audiences: ['clinicians'], clinical: true },
  { id: 'mean-kinetic-temperature', name: 'Mean Kinetic Temperature of a Storage Log', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'in-use-discard-time', name: 'Opened Container: When to Discard', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'storage-excursion-summary', name: 'Temperature Log: Excursions and Time Out of Range', group: 'Q', audiences: ['clinicians'], clinical: false },
  { id: 'hazardous-drug-list-check', name: 'NIOSH Hazardous Drug List Lookup', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'refill-eligible-date', name: 'Earliest Refill Date', group: 'Q', audiences: ['clinicians', 'billers', 'patients'], clinical: false },
  { id: 'overpayment-60day', name: '60-Day Overpayment Report-and-Return Clock', group: 'C', audiences: ['billers'], clinical: false },
  // spec-v82: patient responsibility & coordination of benefits. v78 computes
  // what the payer pays; these four compute what the PATIENT owes -- Medicare
  // cost-share, COB/MSP, the contractual write-off, and the No Surprises Act
  // cap. Money is integer cents; the protection/network gate is hard, not
  // advisory. views/group-c.js, lib/billing-v82.js.
  { id: 'medicare-cost-share', name: 'Medicare Patient Cost-Share (Part A / B / SNF)', group: 'C', audiences: ['patients', 'billers'], clinical: false },
  { id: 'cob-calc', name: 'Coordination of Benefits & Medicare Secondary Payer', group: 'C', audiences: ['billers', 'patients'], clinical: false },
  { id: 'allowed-amount', name: 'Contractual Write-Off vs Patient Balance', group: 'C', audiences: ['billers', 'patients'], clinical: false },
  { id: 'nsa-cost-share', name: 'No Surprises Act Cost-Share (QPA-Based)', group: 'C', audiences: ['patients', 'billers'], clinical: false },
  // Group D: Provider and Plan Lookup
  // Group D: v4 extensions (utilities 115-116)
  // Group E: Clinical Math and Conversions
  { id: 'unit-converter', name: 'Unit Converter', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bmi', name: 'BMI Calculator', group: 'E', audiences: ['patients', 'clinicians', 'educators'], clinical: true },
  { id: 'bsa', name: 'Body Surface Area (BSA)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'map', name: 'Mean Arterial Pressure', group: 'E', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'anion-gap', name: 'Anion Gap', group: 'E', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'corrected-calcium', name: 'Corrected Calcium for Albumin', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'corrected-sodium', name: 'Corrected Sodium for Hyperglycemia', group: 'E', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'aa-gradient', name: 'A-a Gradient', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'egfr', name: 'Estimated GFR (CKD-EPI 2021)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cockcroft-gault', name: 'Cockcroft-Gault Creatinine Clearance', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pack-years', name: 'Pack-Years', group: 'E', audiences: ['patients', 'clinicians', 'educators'], clinical: true },
  { id: 'due-date', name: 'Naegele Pregnancy Due Date', group: 'E', audiences: ['patients', 'clinicians', 'educators'], clinical: true },
  { id: 'qtc', name: 'QTc Correction', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pf-ratio', name: 'P/F Ratio', group: 'E', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // Group E: v4 extensions (utilities 117-128)
  { id: 'anion-gap-dd', name: 'Anion Gap & Delta-Delta', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'corrected-ca-na', name: 'Corrected Calcium / Sodium Suite', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'osmolal-gap', name: 'Osmolal Gap', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aa-pf-suite', name: 'A-a Gradient & P/F Suite', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'winters', name: 'Winters Formula (expected PaCO2)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'shock-index', name: 'MAP / Pulse Pressure / Shock Index', group: 'E', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'bw-bsa-suite', name: 'Body Weight & BSA Suite (IBW / AdjBW / BSA)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'egfr-suite', name: 'eGFR Suite (CKD-EPI 2021 / MDRD / CG)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fena-feurea', name: 'FENa / FEUrea', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'maint-fluids', name: 'Maintenance Fluids (4-2-1)', group: 'E', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'preg-dating', name: 'Pregnancy Dating (LMP / CRL / EDD)', group: 'E', audiences: ['patients', 'clinicians', 'educators'], clinical: true },
  // Group F: Medication and Infusion
  { id: 'drip-rate', name: 'Drip Rate Calculator', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'weight-dose', name: 'Weight-Based Dose', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'conc-rate', name: 'Concentration-to-Rate', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'peds-dose', name: 'Pediatric Quick-Dose Panel (by weight)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'insulin-drip', name: 'Insulin Drip Math', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'anticoag-reversal', name: 'Anticoagulation Reversal Dose', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // spec-v62 §3 Part B (wave 1): ICU-infusion + med-surg bedside math.
  { id: 'blood-4h-window', name: 'Blood Unit 4-Hour Window', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'infusion-time-remaining', name: 'Infusion Time Remaining & Rate-to-Last', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'enteral-free-water', name: 'Enteral Free-Water & Flush Target', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'apap-24h-max', name: 'Acetaminophen 24-Hour Total & Ceiling', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'icu-nutrition-target', name: 'ICU Energy & Protein Target', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vte-prophylaxis-dose', name: 'Enoxaparin Dose (weight & renal)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'norepi-equiv', name: 'Norepinephrine-Equivalent Vasopressor Dose', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v65 §2.1: oxygen-cylinder time-to-empty (respiratory-safety analog of infusion-time-remaining).
  { id: 'o2-cylinder-duration', name: 'Oxygen Cylinder Duration & Max Transport Flow', group: 'F', audiences: ['clinicians', 'field'], clinical: true },
  // spec-v29 wave 29-2 (Group K/O): high-alert removed (ISMP wallet
  // reference); iv-to-po removed (static equivalence table, audit
  // confirmed no numeric output per spec-v29 sec 7.2 deferral).
  // Group F: v4 extensions (utilities 129-135)
  { id: 'opioid-mme', name: 'Opioid MME Calculator (CDC 2022)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'steroid-equiv', name: 'Steroid Equivalence Converter', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'benzo-equiv', name: 'Benzodiazepine Equivalence (Ashton)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'abx-renal', name: 'Antibiotic Renal Dose Adjustment', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vasopressor', name: 'Vasopressor Dose to Rate Calculator', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'tpn-macro', name: 'TPN Macronutrient Calculator', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  // Group G: Clinical Scoring and Reference
  { id: 'gcs', name: 'Glasgow Coma Scale', group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'apgar', name: 'APGAR', group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // peds-vitals removed in spec-v29 wave 29-2 (Group G non-scores): static reference table.
  // lab-ranges removed in spec-v29 wave 29-2 (Group K/O): static table.
  { id: 'abg', name: 'ABG Interpretation Walkthrough', group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'wells-pe', name: 'Wells Score for PE', group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'wells-dvt', name: 'Wells Score for DVT', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chads', name: 'CHA2DS2-VASc', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hasbled', name: 'HAS-BLED', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nihss', name: 'NIH Stroke Scale', group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'tpa-eligibility', name: 'IV Thrombolysis Checklist for Acute Ischemic Stroke (AHA/ASA 2026)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // asa, mallampati, beers removed in spec-v29 wave 29-2 (Group G non-scores): static reference tables.
  // Group G: v4 extensions waves 1-2 (utilities 136-145)
  { id: 'timi', name: 'TIMI Risk Score (UA / NSTEMI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'grace', name: 'GRACE Score (in-hospital mortality)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'intertak', name: 'InterTAK Diagnostic Score (takotsubo vs ACS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acute-pericarditis', name: 'Acute Pericarditis Criteria + Course', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lake-louise-cmr', name: '2018 Lake Louise Criteria (Myocarditis on Cardiac MRI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cardiac-sarcoidosis', name: 'Cardiac Sarcoidosis Criteria (HRS 2014)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'heart', name: 'HEART Score (chest pain)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'perc', name: 'PERC Rule (PE rule-out)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wells-pe-geneva', name: 'Wells PE & Revised Geneva (PE)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'curb-65', name: 'CURB-65', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'psi', name: 'PSI / PORT (pneumonia severity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'qsofa-sofa', name: 'qSOFA / SOFA', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'meld-childpugh', name: 'MELD-3.0 / Child-Pugh', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ranson-bisap', name: 'Ranson / BISAP (acute pancreatitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // Group G: v4 extensions waves 3-4 (utilities 146-156)
  { id: 'centor', name: 'Centor / McIsaac (strep pharyngitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wells-dvt-caprini', name: 'Wells DVT and Caprini VTE Risk', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bishop', name: 'Bishop Score (cervical favorability)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'alvarado-pas', name: 'Alvarado / Pediatric Appendicitis Score', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // mrs removed in spec-v29 wave 29-2 (Group G non-scores): static reference table.
  { id: 'phq9', name: 'PHQ-9 Depression Screener', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'gad7', name: 'GAD-7 Anxiety Screener', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'auditc', name: 'AUDIT-C Alcohol Screener', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'cage', name: 'CAGE Alcohol Screener', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'epds', name: 'Edinburgh Postnatal Depression Scale', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'mini-cog', name: 'Mini-Cog Cognitive Screener', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // Group G: v4 extensions waves 5-6 (utilities 157-160)
  { id: 'ciwa', name: 'CIWA-Ar (alcohol withdrawal)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'caine-wernicke',      name: 'Caine Criteria (Wernicke Encephalopathy)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cows', name: 'COWS (opioid withdrawal)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ascvd', name: 'ASCVD 10-year Risk (PCE)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'prevent', name: 'PREVENT 2023 10-year CVD Risk (race-free)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // Group H: Preparation and Workflow
  { id: 'prep', name: 'Appointment Prep Question Generator', group: 'H', audiences: ['patients'], clinical: false },
  { id: 'prior-auth', name: 'Prior Authorization Checklist Generator', group: 'H', audiences: ['billers'], clinical: false },
  // Group H: v4 extensions (utilities 161-165)
  { id: 'hipaa-auth', name: 'HIPAA Authorization Form Generator', group: 'H', audiences: ['patients'], clinical: false },
  { id: 'roi', name: 'ROI Request Generator', group: 'H', audiences: ['patients'], clinical: false },
  { id: 'discharge-instr', name: 'Discharge Instruction Template', group: 'H', audiences: ['clinicians', 'patients'], clinical: false },
  { id: 'specialty-visit', name: 'Specialty-Visit Question Generator', group: 'H', audiences: ['patients'], clinical: false },
  { id: 'wallet-card', name: 'Medication Wallet Card Generator', group: 'H', audiences: ['patients'], clinical: false },
  // Group I: Field Medicine
  // spec-v29 wave 29-2: 10 Group I field-medicine reference cards
  // removed (adult-arrest-ref, peds-arrest-ref, defib, toxidromes,
  // dot-erg, niosh-pg, cpr-numeric, tccc, hypothermia, heat-illness).
  // Their URL hashes route to the home view with a removed-note via
  // REMOVED_V29_IDS below. Surviving Group I calculators / decision
  // rules remain.
  { id: 'peds-weight-dose', name: 'Pediatric Weight-to-Dose Calculator', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'fast',             name: 'FAST and BE-FAST Stroke Assessment', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'field-triage',     name: 'Trauma Triage Decision Tool (CDC)', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'start-triage',     name: 'START Adult MCI Triage', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'jumpstart-triage', name: 'JumpSTART Pediatric MCI Triage', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'burn-fluid',       name: 'Burn Fluid Resuscitation Calculator', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'peds-ett',         name: 'Pediatric ETT Size Calculator', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'adult-ett-depth', name: 'Adult ETT Depth (Lip Corner)', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'naloxone',         name: 'Naloxone Dosing Calculator', group: 'I', audiences: ['clinicians', 'educators', 'field', 'patients'], clinical: true },
  { id: 'ems-doc',          name: 'EMS Documentation Helper', group: 'I', audiences: ['clinicians', 'field'], clinical: false },
  // spec-v149: roughlogic.com EMS-group parity -- three pre-hospital / field
  // bedside calculators that filled confirmed gaps. lib/ems-v149.js,
  // views/group-v149.js (RV149). peds-vitals is Class B (AHA PALS citation
  // trips ISSUER_PATTERN -> citation-staleness row); the other two are Class A.
  { id: 'peds-weight-est',  name: 'Pediatric Weight Estimate (APLS)', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'peds-vitals',      name: 'Pediatric Vital Signs Reference (PALS)', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'dose-volume',      name: 'Drug Concentration to Volume (draw-up)', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // Group I: v4 extensions (utilities 166-171)
  { id: 'nexus-cspine',     name: 'NEXUS + Canadian C-Spine', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'co-cn-antidote',   name: 'CO / Cyanide / Smoke-Inhalation Antidotes', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // Group J (NEW): Public Health & Travel (utilities 172-180)
  { id: 'tetanus',      name: 'Tetanus Prophylaxis Decision Tree', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'rabies-pep',   name: 'Rabies PEP Decision Tree (CDC, US)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'bbp-exposure', name: 'Bloodborne Pathogen Exposure Decision Tree', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tb-testing',   name: 'TB Testing Interpretation (TST + IGRA)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sti-screening',name: 'STI Screening Interval Reference (CDC)', group: 'J', audiences: ['clinicians', 'patients', 'educators'], clinical: true },

  // spec-v1400: city-burden infectious disease I -- serology and TB. views/group-v1400.js,
  // lib/<id>-v1400.js, mcp/adapters/<id>-v1400.js.
  { id: 'syphilis-serology-sequence', name: 'Syphilis Serology Interpreter (Traditional and Reverse Sequence)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'congenital-syphilis-scenario', name: 'Congenital Syphilis Evaluation Scenario (CDC 2021)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hbv-serology', name: 'Hepatitis B Serology Interpreter (CDC)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hcv-test-sequence', name: 'Hepatitis C Testing Sequence (CDC)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-adult-tb-risk', name: 'California Adult TB Risk Assessment (CDPH)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ltbi-regimen-dosing', name: 'Latent TB Treatment Regimen and Dose (CDC/NTCA 2020)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v1389: involuntary-hold clocks (State & Coverage Reference, Group M). views/group-v1389.js,
  // lib/<id>-v1389.js, mcp/adapters/<id>-v1389.js. Texas first.
  { id: 'tx-emergency-detention-clock', name: 'Texas Emergency Detention Clock (HSC 573.021)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-protective-custody-hearing-clock', name: 'Texas Probable-Cause Hearing Clock (HSC 574.025, 574.005)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ny-mhl-hold-clock', name: 'New York Psychiatric Hold Deadlines (MHL 9.39, 9.37, 9.40, 9.27, 9.13)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nj-civil-commitment-clock', name: 'New Jersey Screening to Commitment Clock (N.J.S.A. 30:4-27.10)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-5150-hold-timeline', name: 'California 5150 Hold Timeline (WIC 5150, 5250, 5256, 5260, 5270.15)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-ed-psych-detention-1799', name: 'California Non-Designated ED Psychiatric Detention (HSC 1799.111)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-5585-minor-hold', name: 'California Minor 72-Hour Psychiatric Hold (WIC 5585.50)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v1393: controlled substances (Group M). views/group-v1393.js, lib/<id>-v1393.js,
  // mcp/adapters/<id>-v1393.js.
  { id: 'pmp-check-required', name: 'Must I Check the Prescription Monitoring Program? (NY, NJ, CA, TX)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acute-opioid-rx-limit', name: 'Initial Opioid Prescription Day Limit for Acute Pain (NY, NJ, TX)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-aprn-pa-controlled-delegation', name: 'Texas APRN/PA Controlled-Substance Delegation Check (Occ. Code 157.0511)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v1397: licensure (Group M). views/group-v1397.js, lib/<id>-v1397.js,
  // mcp/adapters/<id>-v1397.js. New York first, for the November 17, 2026 deadline.
  { id: 'nurse-license-training-requirements', name: 'Nurse Mandated Training and CE: What Is Due (NY, NJ, CA, TX)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-np-103-104-tracker', name: 'California Nurse Practitioner 103/104 Transition Tracker (B&P 2837.103, 2837.104)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-prescriptive-authority-agreement', name: 'Texas Prescriptive Authority Agreement Checker (Occ. Code 157.0512)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v1395: reporting and consent (Group M). views/group-v1395.js, lib/<id>-v1395.js,
  // mcp/adapters/<id>-v1395.js.
  { id: 'mandated-report-router', name: 'Mandated Report: To Whom and How Fast (NY, NJ, CA, TX)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ny-hiv-hcv-test-offer', name: 'New York Required HIV and Hepatitis C Test Offer (PHL 2781-a, 2171)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-adverse-event-1279', name: 'California Reportable Adverse Event (HSC 1279.1)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-sa-forensic-exam-window', name: 'Texas Sexual Assault Forensic Exam Eligibility (CCP 56A.303, HSC 323.004)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'minor-self-consent', name: 'Can This Minor Consent Alone? (CA, TX)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1390: hold criteria and court-ordered outpatient treatment (Group M). views/group-v1390.js,
  // lib/<id>-v1390.js, mcp/adapters/<id>-v1390.js.
  { id: 'ny-aot-kendras-law', name: 'New York Assisted Outpatient Treatment (Kendra\'s Law) Criteria (MHL 9.60)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-grave-disability-sb43', name: 'California Gravely Disabled Definition After SB 43 (WIC 5008(h))', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-care-court-eligibility', name: 'California CARE Court Eligibility (WIC 5972, SB 27)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-emergency-detention-criteria', name: 'Texas Emergency Detention Criteria Checklist (HSC 573.001, 573.012, 573.022)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1391: who decides -- surrogates, proxies, MOLST, and DNR (State & Coverage Reference). views/group-v1391.js,
  // lib/<id>-v1391.js, mcp/adapters/<id>-v1391.js.
  { id: 'ny-fhcda-surrogate', name: 'New York Surrogate Decision-Maker (Family Health Care Decisions Act, PHL 2994-d)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-surrogate-decisionmaker', name: 'California Surrogate Decision-Maker (Probate Code 4711, 4712)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-surrogate-consent-hierarchy', name: 'Texas Surrogate Consent Finder (HSC 313.004, 166.039)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ny-health-care-proxy-check', name: 'New York Health Care Proxy Validity Check (PHL 2981)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ny-molst-checklist-router', name: 'New York MOLST: Which Checklist Applies', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-ooh-dnr-validity', name: 'Texas Out-of-Hospital DNR Validity (HSC 166.082-166.092)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-in-hospital-dnr-pathway', name: 'Texas In-Hospital DNR Order Pathway (HSC 166.203, 166.204)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1392: end of life -- aid in dying, ethics review, death declaration (State & Coverage Reference). views/group-v1392.js,
  // lib/<id>-v1392.js, mcp/adapters/<id>-v1392.js.
  { id: 'ny-maid-timeline', name: 'New York Medical Aid in Dying Steps (PHL Article 28-F)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nj-maid-timeline', name: 'New Jersey Medical Aid in Dying Timeline (N.J.S.A. 26:16-10)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-eoloa-timeline', name: 'California End of Life Option Act Timeline (HSC 443.3)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-ethics-review-timeline', name: 'Texas Ethics Committee Review Timeline (HSC 166.046)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nj-death-religious-exemption', name: 'New Jersey Declaration of Death: Religious Exemption (N.J.S.A. 26:6A-5)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-death-cert-deadline', name: 'Texas Medical Certification of Death Deadline (HSC 193.005)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1394: prenatal and newborn -- infection screening, newborn screen, levels of care, safe surrender (State & Coverage Reference). views/group-v1394.js,
  // lib/<id>-v1394.js, mcp/adapters/<id>-v1394.js.
  { id: 'prenatal-infection-screening-schedule', name: 'Prenatal Syphilis, HIV and Hepatitis B Testing Schedule (NY, NJ, CA, TX)', group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nys-newborn-screen-planner', name: 'New York Newborn Screen Specimen Planner (Wadsworth Center)', group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-neonatal-level-match', name: 'Texas Neonatal Level of Care Matcher (25 TAC 133.186-133.189)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-maternal-level-reference', name: 'Texas Maternal Level of Care Reference (25 TAC 133.206-133.209)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-safe-surrender', name: 'California Safely Surrendered Baby Checklist (HSC 1255.7)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1399: ED throughput and discharge (State & Coverage Reference). views/group-v1399.js,
  // lib/<id>-v1399.js, mcp/adapters/<id>-v1399.js.
  { id: 'ca-apot-calculator', name: 'California Ambulance Patient Offload Time (HSC 1797.120, 1797.120.5)', group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-homeless-discharge-1262-5', name: 'California Homeless Patient Discharge Checklist (HSC 1262.5, SB 1152)', group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'moon-deadline', name: 'Observation Notice (MOON) Deadline', group: 'H', audiences: ['clinicians', 'billers', 'patients'], clinical: false },
  { id: 'nomnc-deadline', name: 'NOMNC Delivery Deadline', group: 'H', audiences: ['clinicians', 'billers', 'patients'], clinical: false },
  { id: 'snf-qualifying-stay', name: 'SNF Qualifying Stay and Benefit Days', group: 'H', audiences: ['clinicians', 'billers', 'patients'], clinical: false },
  { id: 'hospice-period-clock', name: 'Hospice Benefit Period Clock', group: 'H', audiences: ['clinicians', 'billers', 'patients'], clinical: false },
  // spec-v1398: heat, smoke, air, and Valley fever (State & Coverage Reference). views/group-v1398.js,
  // lib/<id>-v1398.js, mcp/adapters/<id>-v1398.js.
  { id: 'aqi-pm25', name: 'Air Quality Index From PM2.5 (EPA, 2024 Breakpoints)', group: 'G', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'calosha-outdoor-heat', name: 'Cal/OSHA Outdoor Heat Rule Triggers (8 CCR 3395)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'calosha-indoor-heat', name: 'Cal/OSHA Indoor Heat Rule Triggers (8 CCR 3396)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'calosha-wildfire-smoke', name: 'Cal/OSHA Wildfire Smoke Respirator Rule (8 CCR 5141.1)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-valley-fever-test-prompt', name: 'Valley Fever: When to Test (CDPH)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1401: prevention after exposure, and arrival screening (State & Coverage Reference). views/group-v1401.js,
  // lib/<id>-v1401.js, mcp/adapters/<id>-v1401.js.
  { id: 'npep-2025', name: 'Non-Occupational HIV PEP Decision (CDC 2025)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'doxy-pep', name: 'Doxycycline PEP for Bacterial STI Prevention (CDC 2024)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'strongyloides-presumptive', name: 'Strongyloides: Presumptive Treatment or Test (CDC Refugee Guidance)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1396: nurse staffing (State & Coverage Reference). views/group-v1396.js,
  // lib/<id>-v1396.js, mcp/adapters/<id>-v1396.js.
  { id: 'nurse-staffing-ratio-check', name: 'Hospital Nurse-to-Patient Ratio Check (CA Title 22, NY ICU)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ca-wpv-report-clock', name: 'California Hospital Workplace Violence Report Deadline (8 CCR 3342)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mandatory-overtime-check', name: 'Can a Nurse Be Required to Work Overtime? (NY, NJ, TX)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'staffing-committee-check', name: 'Hospital Nurse Staffing Committee Requirements (NY, TX)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-workplace-violence-plan-audit', name: 'Texas Workplace Violence Prevention Plan Audit (HSC 331.002-331.004)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tx-safe-harbor-decision-aid', name: 'Texas Nurse Safe Harbor: How to Invoke It (Occ. Code 303.005)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nursing-home-staffing-check', name: 'Nursing Home Minimum Staffing Check (NY, NJ, CA)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nursing-hppd', name: 'Nursing Hours per Patient Day (HPPD) and Skill Mix', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'pbj-hours-per-resident-day', name: 'Nursing Home Hours per Resident Day (CMS PBJ Method and Exclusions)', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'pbj-case-mix-adjusted-hours', name: 'Nursing Home Case-Mix Adjusted Staffing Hours (CMS Formula)', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'nursing-home-staffing-star', name: 'Nursing Home Staffing Star Rating Points (CMS Five-Star Cut Points)', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'staff-turnover-rate', name: 'Staff Turnover and Vacancy Rate (and the CMS PBJ Turnover Measure)', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'fte-from-hours', name: 'FTEs From Hours (Period Hours or the CMS Cost Report Method)', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'bed-occupancy-alos', name: 'Bed Occupancy, Average Daily Census and Average Length of Stay', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'overtime-agency-share', name: 'Overtime and Agency Share of Worked Hours and the Premium Paid', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'unit-budget-variance', name: 'Unit Budget Variance: Flexible Budget, Spending and Volume Variances', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'case-mix-index', name: 'Case Mix Index (CMI) From MS-DRG Relative Weights', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'ed-throughput-measures', name: 'ED Throughput: Median Arrival-to-Departure and Left Without Being Seen (CMS OP-18, OP-22)', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'staffing-grid', name: 'Shift Staffing Grid From Census and Target HPPD', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'reportable-condition-urgency', name: 'Reportable Disease: Report Now or Later? (NY, NJ, CA, TX)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'safe-haven-infant-check', name: 'Safe Haven Infant Check (NY, NJ, TX)', group: 'M', audiences: ['clinicians', 'educators'], clinical: true },
  // Group K (Lab Reference): removed in spec-v29 wave 29-2 (lab-adult,
  // lab-peds, tdm-levels, tox-levels are pure reference-range tables).
  // Group L: Forms & Numbers Literacy (removed in spec-v29 wave 29-2:
  // cms1500, ub04, eob-glossary are pure form / glossary references).
  // Group M (NEW): Eligibility & Benefits (utilities 188-191)
  // Group N (NEW): Literacy Helpers (utilities 192-194)
  { id: 'unit-converter-v4', name: 'Universal Unit Converter (lab + vitals + basics)', group: 'N', audiences: ['patients', 'clinicians', 'educators'], clinical: false },
  { id: 'time-to-dose',      name: 'Time-to-Dose Helper', group: 'N', audiences: ['patients'], clinical: false },
  { id: 'peds-weight-conv',  name: 'Pediatric Weight Converter (lb/oz <-> kg)', group: 'N', audiences: ['patients', 'clinicians', 'educators'], clinical: false },
  // Group O (Patient Safety): high-alert-card removed in spec-v29 wave
  // 29-2 (pure ISMP infographic).

  // spec-v5 §4: deterministic additions for the floor (T1-T17). No live data.
  { id: 'sodium-correction',  name: 'Sodium Correction Rate Planner (Adrogue-Madias)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'free-water-deficit', name: 'Free Water Deficit Calculator',                    group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iron-ganzoni',       name: 'Iron Deficit Calculator (Ganzoni)',                group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pbw-ardsnet',        name: 'Predicted Body Weight + ARDSnet Tidal Volume',     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rsbi',               name: 'Rapid Shallow Breathing Index (RSBI)',             group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mentzer',            name: 'Mentzer Index (Microcytic Anemia Screen)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'saag',               name: 'SAAG (Serum-Ascites Albumin Gradient)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'r-factor',           name: 'R-Factor (Drug-Induced Liver Injury Pattern)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kdigo-aki',          name: 'KDIGO AKI Staging',                                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sgarbossa',          name: 'Modified Sgarbossa Criteria (Smith)',              group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'wellens-criteria', name: 'Wellens Syndrome Criteria (ECG)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'de-winter-pattern', name: 'de Winter Pattern (STEMI Equivalent)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rcri',               name: 'Revised Cardiac Risk Index (RCRI, Lee)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pews',               name: 'Pediatric Early Warning Score (PEWS)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'em-time',            name: 'Time-Based E/M Code Selector (2021)',              group: 'A', audiences: ['billers', 'clinicians', 'educators'], clinical: false },
  { id: 'em-mdm',             name: 'MDM-Based E/M Code Selector (2021)',               group: 'A', audiences: ['billers', 'clinicians', 'educators'], clinical: false },
  { id: 'ndc-convert',        name: 'NDC 10 ↔ 11 Digit Converter',                      group: 'A', audiences: ['billers', 'clinicians', 'educators'], clinical: false },
  { id: 'avpu-gcs',           name: 'AVPU ↔ GCS Quick Reference',                       group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'sbar-template',      name: 'SBAR Handoff Template Generator',                  group: 'H', audiences: ['clinicians', 'field', 'educators'], clinical: false },

  // spec-v916: I-PASS beside SBAR. The receiver's synthesis is reported on its own,
  // because it is the part that gets dropped. views/group-v916.js,
  // lib/ipass-handoff-v916.js, mcp/adapters/ipass-handoff-v916.js.
  { id: 'ipass-handoff',      name: 'I-PASS Handoff Structure',                         group: 'H', audiences: ['clinicians', 'field', 'educators'], clinical: false },

  // spec-v917: the three phases of the WHO Surgical Safety Checklist. The result names the
  // incomplete PHASE, because "the time out" is one phase of three and Sign Out is the one
  // that goes missing. views/group-v917.js, lib/who-surgical-checklist-v917.js,
  // mcp/adapters/who-surgical-checklist-v917.js.
  { id: 'who-surgical-checklist', name: 'WHO Surgical Safety Checklist phases',           group: 'H', audiences: ['clinicians', 'educators'], clinical: false },

  // spec-v918: the FMEA risk priority number, which the tile computes and then declines to
  // band, because there is no standard threshold. views/group-v918.js, lib/fmea-rpn-v918.js,
  // mcp/adapters/fmea-rpn-v918.js.
  { id: 'fmea-rpn',           name: 'FMEA Risk Priority Number',                         group: 'H', audiences: ['clinicians', 'educators'], clinical: false },

  // spec-v919: the Just Culture behaviors. The outcome is collected and then reported as
  // having changed nothing, which is the point of the page. views/group-v919.js,
  // lib/just-culture-v919.js, mcp/adapters/just-culture-v919.js.
  { id: 'just-culture',       name: 'Just Culture behavior and response',               group: 'H', audiences: ['clinicians', 'educators'], clinical: false },

  // spec-v6 §1: deterministic additions, citing 45 CFR (HIPAA) and Figge.
  { id: 'corrected-anion-gap', name: 'Albumin-Corrected Anion Gap (Figge)',             group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'breach-clock',        name: 'HIPAA Breach 60-Day Notification Clock',          group: 'H', audiences: ['billers', 'educators'], clinical: false },
  { id: 'abcd2',               name: 'ABCD2 Score (TIA stroke risk)',                    group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },

  // spec-v12 §3.1 wave 12-1: early-warning bundle.
  { id: 'news2',               name: 'NEWS2 (National Early Warning Score 2)',           group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'mews',                name: 'MEWS (Modified Early Warning Score)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v12 §3.2 wave 12-2: VTE risk & severity bundle.
  { id: 'pesi',                name: 'PESI (Pulmonary Embolism Severity Index)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'spesi',               name: 'sPESI (Simplified PESI)',                          group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'padua',               name: 'Padua Prediction Score (VTE risk in medical inpatients)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v12 §3.3 wave 12-3: upper & lower GI-bleeding bundle.
  { id: 'rockall',             name: 'Rockall Score (upper GI bleeding)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aims65',              name: 'AIMS65 Score (upper GI bleeding mortality)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'oakland',             name: 'Oakland Score (lower GI bleeding safe discharge)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v12 §3.4 wave 12-4: hepatology & liver-fibrosis bundle.
  { id: 'fib4',                name: 'FIB-4 Index for Liver Fibrosis',                   group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'apri',                name: 'APRI (AST to Platelet Ratio Index)',               group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'maddrey-lille',       name: 'Maddrey DF and Lille Model (alcoholic hepatitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v12 §3.5 wave 12-5: imaging-decision bundle.
  { id: 'ccsr',                name: 'Canadian C-Spine Rule (CCR)',                            group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'pecarn-head',         name: 'PECARN Pediatric Head Injury Rule',                group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ottawa-ankle',        name: 'Ottawa Ankle Rules',                               group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'ottawa-sah',          name: 'Ottawa Subarachnoid Hemorrhage Rule',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rcvs2', name: 'RCVS2 Score (Reversible Cerebral Vasoconstriction)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v12 §3.6 wave 12-6: readmission & care-transition risk.
  { id: 'hospital-score',      name: 'HOSPITAL Score for 30-Day Readmission',            group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lace',                name: 'LACE Index for 30-Day Readmission / Death',        group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v12 §3.7 wave 12-7: comorbidity, frailty & performance status.
  { id: 'charlson',            name: 'Charlson Comorbidity Index (age-adjusted)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cfs',                 name: 'Clinical Frailty Scale (CFS, Rockwood)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ecog-karnofsky',      name: 'ECOG and Karnofsky Performance Status',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v12 §3.8 wave 12-8: cardiology + §3.9: critical-care.
  { id: 'killip',              name: 'Killip Classification (acute MI)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sirs',                name: 'SIRS Criteria (with Sepsis-3 context)',            group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // spec-v13 §3.1 wave 13-1: ICU mortality scoring (partial).
  { id: 'mods',                name: 'Multiple Organ Dysfunction Score (MODS)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v13 §3.2 wave 13-2: sedation & delirium bundle.
  { id: 'rass',                name: 'Richmond Agitation-Sedation Scale (RASS)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sas-riker',           name: 'Riker Sedation-Agitation Scale (SAS)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cam-icu',             name: 'CAM-ICU (Confusion Assessment Method, ICU)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'icdsc',               name: 'ICDSC (Intensive Care Delirium Screening Checklist)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: '4at',                 name: '4AT Delirium Screen',                              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'awol',                name: 'AWOL Score (delirium risk at admission)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v13 §3.3 wave 13-3: ICU pain bundle.
  { id: 'cpot',                name: 'CPOT (Critical-Care Pain Observation Tool)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bps',                 name: 'BPS (Behavioral Pain Scale)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v13 §3.4 wave 13-4: nutrition risk bundle.
  { id: 'nutric',              name: 'NUTRIC Score (nutritional risk in critically ill)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mnutric',             name: 'modified NUTRIC (IL-6 omitted)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nrs2002',             name: 'NRS-2002 (Nutrition Risk Screening 2002)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'strongkids', name: 'STRONGkids (Pediatric Nutritional Risk Screen)', group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'must-nutrition',      name: 'MUST (Malnutrition Universal Screening Tool)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v13 §3.5 wave 13-5: ventilation & lung-injury bundle.
  { id: 'rox',                 name: 'ROX Index (HFNC failure prediction)',              group: 'E', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'hacor',               name: 'HACOR Score (NIV failure)',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'berlin-ards',         name: 'Berlin ARDS Criteria',                             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lis-murray',          name: 'Murray Lung Injury Score',                         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lips',                name: 'Lung Injury Prediction Score (LIPS)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v13 §3.6 wave 13-6: vasoactive load.
  { id: 'vis',                 name: 'Vasoactive-Inotropic Score (VIS)',                 group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v13 §3.7 wave 13-7: severe CAP triage.
  { id: 'smart-cop',           name: 'SMART-COP (CAP severity)',                         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'crb65',               name: 'CRB-65 (CAP severity, no BUN)',                    group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'ats-idsa-cap',        name: 'ATS/IDSA Severe CAP Criteria (2019)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v14 §3.2 wave 14-2 (partial): sleep-disordered breathing.
  { id: 'stop-bang',           name: 'STOP-BANG OSA Screen',                             group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'epworth',             name: 'Epworth Sleepiness Scale',                         group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'berlin-osa',          name: 'Berlin Questionnaire (OSA)',                       group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  // spec-v14 §3.3 wave 14-3 (partial): airway, PONV, recovery.
  { id: 'apfel',               name: 'Apfel Simplified PONV Score',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aldrete',             name: 'modified Aldrete Recovery Score',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lemon',               name: 'LEMON Difficult Airway Predictor',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'white-song',          name: 'White-Song Fast-Track Recovery',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v14 §3.4 wave 14-4: AFib bleeding alternatives.
  { id: 'atria-bleeding',      name: 'ATRIA Bleeding Score',                             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'orbit-bleeding',      name: 'ORBIT Bleeding Score',                             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hemorr2hages',        name: 'HEMORR2HAGES Bleeding Score',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v14 §3.5 wave 14-5: medical-inpatient bleeding & VTE prophylaxis.
  { id: 'improve-bleeding',    name: 'IMPROVE Bleeding Risk Score',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'improve-vte',         name: 'IMPROVE VTE Risk Score',                           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v14 §3.6 wave 14-6 (partial): cancer-VTE & VTE-recurrence.
  { id: 'khorana',             name: 'Khorana Cancer-VTE Score',                         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dash-vte',            name: 'DASH VTE-Recurrence Score',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'herdoo2',             name: 'HERDOO2 (women with unprovoked VTE)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v14 §3.7 wave 14-7 (partial): HIT / DIC.
  { id: 'isth-dic',            name: 'ISTH Overt DIC Score',                             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v14 §3.8 wave 14-8 (partial): DAPT duration.
  { id: 'dapt-score',          name: 'DAPT Score (continuation)',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v15 §3.1 wave 15-1 (partial): obstetrics.
  { id: 'bpp',                 name: 'Biophysical Profile (BPP)',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acog-severe-pre',     name: 'ACOG Severe-feature Preeclampsia',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hellp',               name: 'HELLP Syndrome Criteria',                          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'carpenter-coustan',   name: 'Carpenter-Coustan GDM Criteria',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iadpsg',              name: 'IADPSG GDM Criteria',                              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v15 §3.2 wave 15-2: pediatric febrile-infant evaluation.
  { id: 'rochester',           name: 'Rochester Criteria (febrile infant)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'philadelphia',        name: 'Philadelphia Criteria (febrile infant)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'boston-febrile',      name: 'Boston Criteria (febrile infant)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'step-by-step',        name: 'Step-by-Step Approach (febrile infant)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'yos',                 name: 'Yale Observation Scale (YOS)',                           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v15 §3.3 wave 15-3: pediatric respiratory + neurologic.
  { id: 'westley',             name: 'Westley Croup Score',                              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pram-asthma',         name: 'PRAM (pediatric asthma severity)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pass-asthma',         name: 'PASS (pediatric asthma severity)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'peds-gcs',            name: 'Pediatric Glasgow Coma Scale',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nigrovic',            name: 'Bacterial Meningitis Score (Nigrovic)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v15 §3.4 wave 15-4: pediatric imaging-decision companions.
  { id: 'pecarn-iai',          name: 'PECARN Intra-Abdominal Injury Rule',               group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pecarn-cspine',       name: 'PECARN Pediatric C-Spine Rule',                    group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v15 §3.5 wave 15-5 (partial): trauma scoring.
  { id: 'mgap',                name: 'MGAP Trauma Score',                                group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gap',                 name: 'GAP Trauma Score',                                 group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'big',                 name: 'BIG Score (pediatric trauma)',                     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v29 §4 wave 29-3a: nurse-bedside scoring tiles (partial).
  { id: 'braden',              name: 'Braden Scale (pressure injury risk)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'morse-falls',         name: 'Morse Fall Scale',                                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hendrich-ii',         name: 'Hendrich II Fall Risk Model',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cam',                 name: 'Confusion Assessment Method (CAM, non-ICU)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ich-score',           name: 'ICH Score (Hemphill 2001)',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'max-ich', name: 'max-ICH Score (Intracerebral Hemorrhage)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hunt-hess-wfns',      name: 'Hunt-Hess + WFNS aneurysmal SAH grading',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'raymond-roy', name: 'Raymond-Roy Occlusion Classification (Coiled Aneurysm)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mnihss',              name: 'modified NIHSS (mNIHSS, 11-item)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aldrete-padss',       name: 'modified Aldrete + PADSS (PACU discharge)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v29 §4 wave 29-3b: nurse-bedside criteria bundles.
  { id: 'npiap-staging',       name: 'NPIAP pressure injury stage selector',             group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'norton-push',         name: 'Norton Scale + PUSH Tool',                         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vip-extravasation',   name: 'VIP + INS infiltration / extravasation grading',   group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'blood-compat',        name: 'ABO/Rh blood-product compatibility quick-check',   group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v29 §4 wave 29-3c: nurse-bedside math.
  { id: 'insulin-correction',     name: 'Insulin correction (ISF / ICR)',                   group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hypoglycemia-level', name: 'Hypoglycemia Level (ADA) and First Step', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'electrolyte-replacement',name: 'Electrolyte replacement ladder (K / Mg / Phos)',   group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'crrt-dose',              name: 'CRRT effluent dose + citrate-Ca ratio',            group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ecmo-titration',         name: 'ECMO sweep / flow titration helper',               group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v29 §4 wave 29-3d: timer / workflow bedside tiles.
  { id: 'ews-escalation',         name: 'NEWS2 / MEWS escalation + re-assessment timer',    group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'restraint-timer',        name: 'Restraint reassessment timer (CMS 42 CFR 482.13)', group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sepsis-bundle-clock',    name: 'Surviving Sepsis bundle timer + lactate clearance', group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'code-blue-clock',        name: 'Code-blue documentation timer (AHA 2020)',         group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mtp-tracker',            name: 'Massive Transfusion 1:1:1 ratio tracker (PROPPR)',  group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'device-day-counter',     name: 'Foley / central-line device-day counter (CDC)',    group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bristol-girth',          name: 'Bristol stool type + abdominal-girth trend',       group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v29 §4 wave 29-3e: vent bundle (closes wave 29-3).
  { id: 'vent-sbt-peep',          name: 'SBT readiness + ARDSnet PEEP/FiO2 table',           group: 'H', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v30 §2: thermal-emergency decision tiles (re-admits the v29
  // wave 29-2 hypothermia / heat-illness reference cards as decisions).
  { id: 'hypothermia-rewarm',     name: 'Swiss hypothermia staging + rewarming algorithm',  group: 'I', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'heatstroke-decision',    name: 'Heat exhaustion vs heat stroke + cooling algorithm', group: 'I', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v31 §2.1: Beers deprescribing checker (resolves spec-v29 §10.4).
  { id: 'beers-check',            name: 'Beers Criteria deprescribing checker (AGS 2023)',  group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'stopp-start-v3', name: 'STOPP/START Version 3 Screen', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v32 §2: non-verbal pain scales for nurse-bedside use.
  { id: 'flacc',                  name: 'FLACC scale (pediatric non-verbal pain)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'painad',                 name: 'PAINAD (Pain Assessment in Advanced Dementia)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nips',                   name: 'NIPS (Neonatal Infant Pain Scale)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v33 §2: opioid-sedation + neonatal-pain extensions.
  { id: 'npass',                  name: 'N-PASS (Neonatal Pain, Agitation, Sedation Scale)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cries',                  name: 'CRIES neonatal postoperative pain scale',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'poss',                   name: 'POSS (Pasero Opioid-induced Sedation Scale)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v34 §2: pediatric ICU bedside extensions.
  { id: 'comfort-b',              name: 'COMFORT-B Behavioral Scale (pediatric sedation)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wat-1',                  name: 'WAT-1 (pediatric iatrogenic withdrawal)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sbs',                    name: 'SBS (State Behavioral Scale, pediatric ICU)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v35 §2: pediatric ICU iatrogenic-withdrawal companion to WAT-1.
  { id: 'sos',                    name: 'SOS (Sophia Observation withdrawal Symptoms)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v36 §2: maternal track-and-trigger (obstetric early warning).
  { id: 'meows',                  name: 'MEOWS (Modified Early Obstetric Warning System)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v37 §2: prehospital / ED stroke triage scales (CPSS + LAMS).
  { id: 'cpss',                   name: 'CPSS (Cincinnati Prehospital Stroke Scale)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lams',                   name: 'LAMS (Los Angeles Motor Scale, LVO prediction)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v38 §2: prehospital LVO predictor companion to LAMS (5-item Pérez de la Ossa 2014).
  { id: 'race',                   name: 'RACE (Rapid Arterial oCclusion Evaluation)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v39 §2: ED stroke recognition with stroke-mimic discrimination.
  { id: 'rosier',                 name: 'ROSIER (Recognition of Stroke in the Emergency Room)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v40 §2: post-stroke bedside dysphagia screen (aspiration risk before oral intake).
  { id: 'guss',                   name: 'GUSS (Gugging Swallowing Screen, post-stroke dysphagia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v41 §2: ICU coma scale for intubated/sedated patients (GCS alternative with brainstem).
  { id: 'four-score',             name: 'FOUR Score (ICU coma scale for intubated patients)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v42 §2: geriatric / discharge-planning functional status (ADL independence).
  { id: 'katz-adl',               name: 'Katz ADL (Activities of Daily Living index)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v43 §2: instrumental ADL companion to Katz (medications, finances, transport, etc.).
  { id: 'lawton-iadl',            name: 'Lawton IADL (Instrumental Activities of Daily Living)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v44 §2: rehab-nursing weighted ADL (10 items, 0-100; serial tracking).
  { id: 'barthel',                name: 'Barthel Index (weighted ADL for rehab nursing)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v45 §2: bedside suicide-risk screening (Joint Commission / SAMHSA recommended).
  { id: 'cssrs',                  name: 'C-SSRS Screener (Columbia Suicide Severity Rating Scale)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v86 (first feature spec of the spec-v85 Advanced Clinical Calculators
  // program): three deterministic toxicology decision rules. Hunter serotonin-
  // toxicity criteria, EXTRIP salicylate hemodialysis indication, and the
  // ethanol-corrected osmolar gap + AACT fomepizole rule. Input-driven, no
  // bundled drug database (doctrine clause 2). views/group-v12.js, lib/tox-v86.js.
  { id: 'serotonin-toxicity',     name: 'Serotonin Toxicity (Hunter Criteria)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'salicylate-toxicity',    name: 'Salicylate Poisoning + EXTRIP Hemodialysis Indication', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'toxic-alcohol',          name: 'Toxic Alcohol: Osmolar Gap + Fomepizole Indication', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v88 (third feature spec of the spec-v85 Advanced Clinical Calculators
  // program): endocrine + oncologic emergencies. ADA DKA/HHS classification and
  // Cairo-Bishop tumor-lysis grading (Group G); the Calvert carboplatin dose
  // with the FDA GFR cap lives in Group F below. views/group-v14.js,
  // lib/metabolic-onc-v88.js.
  { id: 'dka-hhs',                name: 'DKA vs HHS Classification + DKA Severity (ADA)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tls-cairo-bishop',       name: 'Tumor Lysis Syndrome (Cairo-Bishop grading)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v89 (fourth and final feature spec of the spec-v85 Advanced Clinical
  // Calculators program): rheumatology, hepatology & perioperative. DAS28
  // disease activity, King's College Criteria, ASA Physical Status, and the
  // Surgical Apgar Score - all Group G. views/group-v15.js, lib/rheum-periop-v89.js.
  { id: 'das28',                  name: 'DAS28 (rheumatoid arthritis disease activity, ESR/CRP)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kings-college',          name: 'King’s College Criteria (acetaminophen-induced ALF)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'asa-ps',                 name: 'ASA Physical Status Classification',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'surgical-apgar',         name: 'Surgical Apgar Score (intraoperative outcome)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v90 (first feature spec of Wave 2 of the spec-v85 Advanced Clinical
  // Calculators program): cardiology & ECG. Mean QRS axis, ECG-LVH voltage
  // criteria, TIMI-STEMI, Duke treadmill, cardiac power output, and continuity-
  // equation aortic valve area. views/group-v16.js, lib/cardio-v90.js.
  { id: 'ecg-axis',               name: 'Mean QRS Axis (frontal plane, hexaxial)',          group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hrv-time-domain', name: 'Heart Rate Variability: Time Domain (Task Force 1996)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hrv-frequency-domain', name: 'Heart Rate Variability: Frequency Domain (Task Force 1996)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eeg-band-power', name: 'EEG Power by Frequency Band (IFCN Glossary Bands)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'qrs-detect-trace', name: 'Beat Detection in a Single-Lead ECG Trace (Pan-Tompkins)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ectopy-burden', name: 'Ectopic Beat and Arrhythmia Burden', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'spo2-arms-accuracy', name: 'Pulse Oximeter Accuracy (Arms) From Paired Readings', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pwv-carotid-femoral', name: 'Carotid-Femoral Pulse Wave Velocity', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lvh-criteria',           name: 'ECG LVH Voltage Criteria (Sokolow-Lyon, Cornell)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'atrial-enlargement',     name: 'ECG Atrial Enlargement Criteria (left and right)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1997: built with what the measurement literature says about it (Malik 2000, Kors 1998).
  { id: 'qt-dispersion',          name: 'QT Dispersion (12-lead ECG)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'timi-stemi',             name: 'TIMI Risk Score for STEMI (Morrow)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'duke-treadmill',         name: 'Duke Treadmill Score (exercise-test prognosis)',   group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cardiac-power-output',   name: 'Cardiac Power Output (CPO)',                        group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aortic-valve-area',      name: 'Aortic Valve Area (continuity equation)',          group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v91 (Wave 2 of the spec-v85 Advanced Clinical Calculators program):
  // pulmonary function & chronic respiratory disease. GOLD spirometric grade,
  // BODE COPD prognosis, GAP index for IPF, GLI-2012 predicted spirometry, and
  // the mMRC dyspnea scale. views/group-v17.js, lib/pulm-v91.js.
  { id: 'gold-spirometry',        name: 'GOLD Spirometric Grade (COPD)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bode-index',             name: 'BODE Index (COPD prognosis)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gap-ipf',                name: 'GAP Index (idiopathic pulmonary fibrosis)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'predicted-spirometry',   name: 'Predicted Spirometry + LLN (GLI-2012)',            group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mmrc-dyspnea',           name: 'mMRC Dyspnea Scale',                               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v92 (Wave 2 of the spec-v85 Advanced Clinical Calculators program):
  // nephrology. KDIGO CKD G×A staging, spot urine albumin/protein ratios,
  // hemodialysis adequacy (URR + Daugirdas Kt/V), the Mehran contrast-nephropathy
  // risk score, and the 2021 race-free CKD-EPI cystatin-C eGFR.
  // views/group-v18.js, lib/nephro-v92.js.
  { id: 'ckd-staging',            name: 'KDIGO CKD Staging (G×A risk)',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'uacr-upcr',              name: 'Urine Albumin/Protein-to-Creatinine Ratio',        group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ktv-urr',                name: 'Dialysis Adequacy (URR + Kt/V)',                   group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mehran-cin',             name: 'Mehran Contrast-Induced Nephropathy Risk',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ckd-epi-cystatin',       name: 'CKD-EPI 2021 Cystatin-C eGFR (race-free)',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v93 (Wave 2 of the spec-v85 Advanced Clinical Calculators program):
  // hepatology & GI disease activity. The NAFLD Fibrosis Score, the modified
  // Glasgow (Imrie) pancreatitis severity, Truelove & Witts and Mayo for
  // ulcerative colitis, the Harvey-Bradshaw index for Crohn's, and the Milan
  // criteria for HCC transplant eligibility. views/group-v19.js, lib/hepgi-v93.js.
  { id: 'nafld-fibrosis',         name: 'NAFLD Fibrosis Score',                             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'glasgow-imrie',          name: 'Modified Glasgow (Imrie) Pancreatitis Severity',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'truelove-witts',         name: 'Truelove & Witts UC Severity',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'harvey-bradshaw',        name: 'Harvey-Bradshaw Index (Crohn’s activity)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mayo-uc',                name: 'Mayo Score / Partial Mayo (ulcerative colitis)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'milan-criteria',         name: 'Milan Criteria (HCC transplant eligibility)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v94 (Wave 2 of the spec-v85 Advanced Clinical Calculators program):
  // hematology & oncology prognostic scores. The HScore for reactive HLH, the
  // revised IPSS-R for MDS, the FLIPI/IPI lymphoma indices, the MASCC febrile-
  // neutropenia risk index, and the Sokal/ELTS CML risk scores. They join the
  // heme bedside cluster (anc, khorana, four-ts, isth-dic, tls-cairo-bishop)
  // with the malignancy-prognosis layer. views/group-v20.js, lib/hemonc-v94.js.
  { id: 'hscore-hlh',             name: 'HScore (reactive hemophagocytic syndrome)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ipss-r-mds',             name: 'Revised IPSS-R (myelodysplastic syndromes)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1994: the authors' own MIT-licensed R package carries the gene weights.
  { id: 'ipss-m-mds',             name: 'IPSS-M (Molecular IPSS, myelodysplastic syndromes)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'flipi',                  name: 'FLIPI + IPI Lymphoma Prognostic Indices',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mascc',                  name: 'MASCC Risk Index (febrile neutropenia)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sokal-cml',              name: 'Sokal / ELTS Risk Scores (CML)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v95 (Wave 2 of the spec-v85 Advanced Clinical Calculators program):
  // neurology outcome scales & structural grading. The modified Rankin and
  // GOS-E functional-outcome endpoints, Hoehn & Yahr Parkinson staging, the
  // Spetzler-Martin AVM surgical grade (+ Lawton-Young supplement), the
  // House-Brackmann facial-nerve grade, and the MIDAS migraine-disability
  // index. They join the acute neuro cluster (nihss, ich-score,
  // hunt-hess-wfns, four-score, abcd2) with the longitudinal layer the same
  // patient is followed with. views/group-v21.js, lib/neuro-v95.js.
  { id: 'mrs',                    name: 'Modified Rankin Scale (mRS, stroke outcome)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gose',                   name: 'Glasgow Outcome Scale - Extended (GOS-E)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'disability-rating-scale', name: 'Disability Rating Scale (DRS, Brain Injury)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hoehn-yahr',             name: 'Hoehn & Yahr Parkinson Disease Staging',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'spetzler-martin',        name: 'Spetzler-Martin AVM Grade (+ Lawton-Young)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'house-brackmann',        name: 'House-Brackmann Facial Nerve Grading',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'seddon-sunderland',      name: 'Seddon-Sunderland Nerve Injury Classification',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'concussion-rts',         name: 'Graduated Return to Sport After Concussion',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cosyntropin-stim',       name: 'Cosyntropin (ACTH) Stimulation Test Interpretation', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'avf-rule-of-6s',         name: 'AV Fistula Maturation (Rule of 6s)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'icdr-retinopathy',       name: 'Diabetic Retinopathy Severity (ICDR Scale)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hpa-glaucoma',           name: 'Hodapp-Parrish-Anderson Staging (Glaucoma Visual Field)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'isis-shoulder',          name: 'Instability Severity Index Score (Shoulder, ISIS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'abc-psi', name: 'ABC Classification (Posterior Shoulder Instability)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'snyder-slap', name: 'Snyder SLAP Lesion Classification', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'anaphylaxis-grade',      name: 'Anaphylaxis Severity Grade (Ring & Messmer)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'anaphylaxis-criteria',   name: 'Anaphylaxis Diagnostic Criteria (2020 WAO)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dexamethasone-suppression', name: 'Dexamethasone Suppression Test (1 mg Overnight)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'crs-grade',              name: 'Cytokine Release Syndrome Grade (ASTCT)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'icans-grade',            name: 'ICANS Neurotoxicity Grade (ASTCT)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dme-severity',           name: 'Diabetic Macular Edema Severity (ICDR)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'concussion-rtl',         name: 'Graduated Return to Learn After Concussion',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gvhd-grade',             name: 'Acute GVHD Grade (Modified Glucksberg)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cholangitis-severity',   name: 'Acute Cholangitis Severity (Tokyo Guidelines TG18)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cholecystitis-severity', name: 'Acute Cholecystitis Severity (Tokyo Guidelines TG18)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cholangitis-diagnosis',  name: 'Acute Cholangitis Diagnosis (Tokyo Guidelines TG18)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cholecystitis-diagnosis', name: 'Acute Cholecystitis Diagnosis (Tokyo Guidelines TG18)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'deauville-score',        name: 'Deauville 5-Point Score (PET Response, Lymphoma)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'jones-criteria',         name: 'Jones Criteria (Acute Rheumatic Fever, 2015)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gold-abe',               name: 'GOLD ABE Assessment (COPD Group A/B/E)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cdi-severity',           name: 'C. difficile Infection Severity (IDSA/SHEA)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'la-esophagitis',         name: 'LA Grade (Erosive Esophagitis, GERD)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kyoto-gastritis', name: 'Kyoto Classification of Gastritis Score', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ccs-angina',             name: 'CCS Angina Grade (Canadian Cardiovascular Society)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'clavien-dindo',          name: 'Clavien-Dindo Classification (Surgical Complications)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hinchey',                name: 'Hinchey Classification (Acute Diverticulitis)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bi-rads',                name: 'BI-RADS Assessment Category (Breast Imaging)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'siewert',                name: 'Siewert Classification (GEJ Adenocarcinoma)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wexner',                 name: 'Wexner Fecal Incontinence Score (Cleveland Clinic)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lung-rads',              name: 'Lung-RADS v2022 Category (Lung Cancer Screening)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'o-rads',                 name: 'O-RADS US v2022 Category (Ovarian-Adnexal Mass)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'li-rads',                name: 'LI-RADS v2018 Category (CT/MRI, HCC Imaging)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'montreal-ibd',           name: 'Montreal Classification (IBD Phenotype)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'paris-classification',   name: 'Paris Classification (Superficial GI Lesions)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nottingham-prognostic-index', name: 'Nottingham Prognostic Index (Breast Cancer)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1998: NCI's Gail model, its constants copied by script from the BCRA R source and checked against NCI's calculator.
  { id: 'gail-bcrat', name: 'Gail Model Breast Cancer Risk (NCI BCRAT)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fitzpatrick-skin-type',  name: 'Fitzpatrick Skin Phototype (I-VI)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'haggitt-level',          name: 'Haggitt Level (Malignant Polyp Invasion)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kikuchi-level',          name: 'Kikuchi Level (Sessile Submucosal Invasion)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kudo-pit-pattern',       name: 'Kudo Pit-Pattern (Colorectal Lesion)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nice-classification',    name: 'NICE Classification (NBI Colorectal Lesion)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'jnet-classification',    name: 'JNET Classification (Magnifying NBI Colorectal)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'midas',                  name: 'MIDAS (Migraine Disability Assessment)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v96 (Wave 2 of spec-v85): six clinician-rated psychiatry rating scales
  // that sit one rung above the brief self-report screeners (phq9, gad7, cssrs,
  // gds15, epds, auditc) -- the instruments a psychiatrist uses to MEASURE
  // depression / anxiety / OCD / PTSD severity and track treatment response, plus
  // the bipolar-spectrum (mdq) and PTSD (pcl5) screens the catalog was missing.
  // views/group-v22.js, lib/psych-v96.js.
  { id: 'hamd',                   name: 'Hamilton Depression Rating Scale (HAM-D, 17-item)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hama',                   name: 'Hamilton Anxiety Rating Scale (HAM-A, 14-item)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'madrs',                  name: 'Montgomery-Asberg Depression Rating Scale (MADRS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mdq',                    name: 'Mood Disorder Questionnaire (MDQ, bipolar screen)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ybocs',                  name: 'Yale-Brown Obsessive Compulsive Scale (Y-BOCS)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pcl5',                   name: 'PTSD Checklist for DSM-5 (PCL-5, 20-item)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v97 (Wave 2 of spec-v85): five perioperative risk instruments one rung
  // above the screening indices already in the catalog (rcri, ariscat, lemon,
  // apfel, asa-ps, surgical-apgar). Two are published logistic PROBABILITY models
  // (Gupta MICA cardiac, Gupta respiratory failure), two are validated weighted
  // INDICES (Arozullah pneumonia, El-Ganzouri airway), and one is a preoperative
  // point-score MORTALITY model (POSPOM). views/group-v23.js, lib/periop-v97.js.
  { id: 'gupta-mica',             name: 'Gupta Perioperative Cardiac Risk (MICA)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gupta-respiratory-failure', name: 'Gupta Postoperative Respiratory Failure Risk',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'arozullah-pneumonia',    name: 'Arozullah Postoperative Pneumonia Risk Index',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'el-ganzouri',            name: 'El-Ganzouri Risk Index (difficult intubation)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pospom',                 name: 'POSPOM (preoperative postoperative-mortality score)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v142 (Wave 8 of spec-v100, program-opening): six classic surgical /
  // anesthetic risk instruments beside the modern periop cluster above. POSSUM
  // and its Portsmouth recalibration drive logistic morbidity/mortality
  // equations; SORT is the modern six-variable bedside mortality estimate;
  // Goldman is the 1977 ancestor of rcri; Wilson is an anatomic difficult-airway
  // predictor distinct from el-ganzouri; the Surgical Risk Scale is the
  // CEPOD+ASA+BUPA audit score. views/group-v142.js, lib/surg-v142.js (RV142).
  { id: 'possum',                 name: 'POSSUM (operative morbidity & mortality)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'p-possum',               name: 'P-POSSUM (Portsmouth-recalibrated mortality)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'goldman-cardiac-risk',   name: 'Goldman Cardiac Risk Index',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wilson-airway',          name: 'Wilson Risk Sum Score (difficult intubation)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'surgical-risk-scale',    name: 'Surgical Risk Scale (Sutton)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v143 (Wave 8 of spec-v100): five frailty / geriatric-oncology screening
  // instruments that deepen the charlson / cfs frailty-comorbidity panel and the
  // ecog-karnofsky oncology cluster. mFI-5/mFI-11 are the free, published
  // surrogates for the proprietary ACS-NSQIP risk calculator; the FRAIL Scale and
  // VES-13 are bedside screens; CARG is the standard pre-chemotherapy toxicity
  // predictor for adults >= 65. views/group-v143.js, lib/frailty-v143.js (RV143).
  { id: 'mfi-5',                  name: 'Modified 5-Item Frailty Index (mFI-5)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mfi-11',                 name: 'Modified 11-Item Frailty Index (mFI-11)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'frail-scale',            name: 'FRAIL Scale (frailty screen)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ves-13',                 name: 'Vulnerable Elders Survey-13 (VES-13)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'carg-toxicity',          name: 'CARG Chemotherapy Toxicity Tool',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v144 (Wave 8 of spec-v100): six orthopedic fracture-classification
  // decision rules beside the orthopedic triage/risk cluster (ottawa-ankle,
  // ottawa-knee, nexus-cspine, canadian-c-spine). Per the spec-v100 §2
  // classification clarification, each consumes the clinician's read of the film
  // (wound size, displacement, fibula level, plateau geometry, physeal pattern,
  // displaced-part count) and computes a class -- not a no-input reference table.
  // views/group-v144.js, lib/ortho-v144.js (RV144).
  { id: 'gustilo-anderson',       name: 'Gustilo-Anderson Open Fracture Classification',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'garden-classification',  name: 'Garden Classification (femoral neck)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'weber-ankle',            name: 'Danis-Weber Ankle Classification',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'schatzker-classification', name: 'Schatzker Classification (tibial plateau)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'salter-harris',          name: 'Salter-Harris Classification (physeal fracture)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'neer-classification',    name: 'Neer Classification (proximal humerus)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mason-radial-head',      name: 'Mason-Johnston Radial Head Fracture Classification', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mayo-olecranon',         name: 'Mayo Classification (Olecranon Fracture)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hawkins-talar',          name: 'Hawkins Classification (Talar Neck Fracture)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sanders-calcaneal',      name: 'Sanders Classification (Calcaneal Fracture)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ficat-arlet',            name: 'Ficat-Arlet Staging (Femoral Head AVN)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lichtman-kienbock',      name: 'Lichtman Staging (Kienböck Disease)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'catterall-perthes',      name: 'Catterall Classification (Legg-Calvé-Perthes)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'herring-pillar',         name: 'Herring Lateral Pillar Classification (Perthes)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'strasberg-bdi',          name: 'Strasberg Classification (Bile Duct Injury)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fazekas-wmh',            name: 'Fazekas Scale (White Matter Hyperintensities)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tscherne-closed',        name: 'Tscherne Classification (Closed-Fracture Soft Tissue)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'goligher-hemorrhoids',   name: 'Goligher Classification (Internal Hemorrhoids)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lansky',                 name: 'Lansky Play-Performance Scale (Pediatric)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'crowe-ddh',              name: 'Crowe Classification (Hip Dysplasia)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tonnis-hip-oa',          name: 'Tonnis Classification (Hip Osteoarthritis)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lachman-acl',            name: 'Lachman Test Grade (ACL Laxity)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ceap-venous',            name: 'CEAP Classification (Chronic Venous Disease)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nyha-class',             name: 'NYHA Functional Classification (Heart Failure)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ramsay-sedation',        name: 'Ramsay Sedation Scale',                             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pressure-injury-stage',  name: 'NPIAP Pressure Injury Staging',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kwb-retinopathy',        name: 'Keith-Wagener-Barker (Hypertensive Retinopathy)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tanner-staging',         name: 'Tanner Staging (Sexual Maturity Rating)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'forrester-hemodynamic',  name: 'Forrester Hemodynamic Classification (Acute MI)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'shaffer-angle',          name: 'Shaffer Gonioscopy Angle Grade',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cas-ted',                name: 'Clinical Activity Score (Thyroid Eye Disease)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'prague-barrett',         name: 'Prague C&M Criteria (Barrett Esophagus)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'neck-zone',              name: 'Penetrating Neck Trauma Zones (I-III)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pas-swallow',            name: 'Penetration-Aspiration Scale (Swallow Study)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ross-hf-peds',           name: 'Ross Classification (Pediatric Heart Failure)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nohria-stevenson',       name: 'Nohria-Stevenson Profiles (Acute Heart Failure)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hartofilakidis-ddh',     name: 'Hartofilakidis Classification (Hip Dysplasia)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'c-rads',                 name: 'C-RADS Category (CT Colonography)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cad-rads',               name: 'CAD-RADS 2.0 Category (Coronary CTA)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ni-rads',                name: 'NI-RADS Category (Head & Neck Surveillance)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pauwels-femoral-neck',   name: 'Pauwels Classification (Femoral Neck Fracture)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pipkin-femoral-head',    name: 'Pipkin Classification (Femoral Head Fracture)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'denis-sacral',           name: 'Denis Classification (Sacral Fracture)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aospine-sacral', name: 'AOSpine Sacral Classification', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gartland-supracondylar', name: 'Gartland Classification (Supracondylar Humerus)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'delbet-femoral-neck',    name: 'Delbet Classification (Pediatric Femoral Neck)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tile-pelvic',            name: 'Tile Classification (Pelvic Ring Injury)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'young-burgess',          name: 'Young-Burgess Classification (Pelvic Ring)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'winquist-hansen',        name: 'Winquist-Hansen Classification (Femoral Shaft)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eichenholtz-charcot',    name: 'Eichenholtz Classification (Charcot Foot)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'risser-sign',            name: 'Risser Sign (Skeletal Maturity)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'spetzler-ponce',         name: 'Spetzler-Ponce Classification (Cerebral AVM)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'schwab-england',         name: 'Schwab & England ADL Scale (Parkinson)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pirani-clubfoot',        name: 'Pirani Score (Clubfoot Severity)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dimeglio-clubfoot',      name: 'Dimeglio Classification (Clubfoot Severity)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'brodsky-tonsil',         name: 'Brodsky Tonsil Grading Scale',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'koos-schwannoma',        name: 'Koos Grade (Vestibular Schwannoma)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'knosp-adenoma',          name: 'Knosp Grade (Pituitary Adenoma)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hardy-adenoma',          name: 'Hardy Classification (Pituitary Adenoma)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lauren-gastric',         name: 'Lauren Classification (Gastric Cancer)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'borrmann-gastric',       name: 'Borrmann Classification (Gastric Cancer)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'parks-fistula',          name: 'Parks Classification (Anal Fistula)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sievers-bav',            name: 'Sievers Classification (Bicuspid Aortic Valve)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'el-khoury-ar',           name: 'El Khoury Classification (Aortic Regurgitation)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'carpentier-mr',          name: 'Carpentier Classification (Mitral Regurgitation)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bismuth-corlette',       name: 'Bismuth-Corlette Classification (Perihilar Cholangiocarcinoma)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nyhus-hernia',           name: 'Nyhus Classification (Groin Hernia)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'zargar-caustic',         name: 'Zargar Classification (Caustic Injury)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lauge-hansen',           name: 'Lauge-Hansen Classification (Ankle Fracture)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'berndt-harty',           name: 'Berndt-Harty Classification (Talar OCL)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'regan-morrey',           name: 'Regan-Morrey Classification (Coronoid Fracture)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'savary-miller',          name: 'Savary-Miller Classification (Reflux Esophagitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'le-fort',                name: 'Le Fort Classification (Midface Fracture)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'steinberg-avn',          name: 'Steinberg Staging (Femoral Head AVN)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'meyers-mckeever',        name: 'Meyers-McKeever Classification (Tibial Eminence)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ideberg-glenoid',        name: 'Ideberg Classification (Glenoid Fossa Fracture)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'walch-glenoid',          name: 'Walch Classification (Glenoid Morphology, OA)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nerot-sirveaux', name: 'Nerot-Sirveaux Classification (Scapular Notching)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'anderson-dalonzo',       name: 'Anderson-D\'Alonzo Classification (Odontoid Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'levine-edwards',         name: 'Levine-Edwards Classification (Hangman Fracture)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lisfranc-myerson',       name: 'Myerson Classification (Lisfranc Injury)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lawrence-botte-5th-mt', name: 'Lawrence and Botte Classification (Fifth Metatarsal Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'seinsheimer-subtroch',   name: 'Seinsheimer Classification (Subtrochanteric Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mayfield-perilunate',    name: 'Mayfield Classification (Perilunate Instability)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'geissler-carpal',        name: 'Geissler Classification (Carpal Ligament Injury)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'russe-scaphoid',         name: 'Russe Classification (Scaphoid Fracture)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wassel-thumb',           name: 'Wassel Classification (Thumb Polydactyly)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'milch-condyle',          name: 'Milch Classification (Lateral Condyle Fracture)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cotton-myer',            name: 'Myer-Cotton Grade (Subglottic Stenosis)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'friedman-tongue',        name: 'Friedman Tongue Position (OSA Staging)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sun-ac-cell',            name: 'SUN Anterior Chamber Cell Grade (Uveitis)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sun-ac-flare',           name: 'SUN Anterior Chamber Flare Grade (Uveitis)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'marsh-oberhuber',        name: 'Marsh-Oberhuber Classification (Celiac Histology)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bethesda-thyroid',       name: 'Bethesda System (Thyroid Cytopathology)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vur-grade',              name: 'Vesicoureteral Reflux Grade (VCUG)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gell-coombs',            name: 'Gell and Coombs Hypersensitivity Classification',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vaughan-williams',       name: 'Vaughan Williams Antiarrhythmic Classification',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mrc-power',              name: 'MRC Muscle Power Grade',                            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sarnat-hie',             name: 'Sarnat Staging (Neonatal HIE)',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'papile-ivh',             name: 'Papile Grade (Germinal Matrix / IVH)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bell-nec',               name: 'Modified Bell Staging (NEC)',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'baden-walker',           name: 'Baden-Walker Prolapse Grade',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'modic-changes',          name: 'Modic Changes (Vertebral Endplate MRI)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pfirrmann-disc',         name: 'Pfirrmann Disc Degeneration Grade',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'msu-disc-herniation', name: 'MSU Classification (Lumbar Disc Herniation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'van-herick',             name: 'Van Herick Angle Grade',                           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'biffl-bcvi',             name: 'Biffl Grade (Blunt Cerebrovascular Injury)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'goutallier',             name: 'Goutallier Grade (Rotator Cuff Fatty Infiltration)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ellman-partial-rc', name: 'Ellman Classification (Partial-Thickness Rotator Cuff Tear)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eaton-littler',          name: 'Eaton-Littler Stage (Thumb CMC Arthritis)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'watson-slac', name: 'Watson-Ballet SLAC Wrist Stage', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kanavel-signs', name: 'Kanavel Signs (Flexor Tenosynovitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hamada',                 name: 'Hamada Grade (Cuff Tear Arthropathy)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'collin-rc', name: 'Collin Classification (Massive Rotator Cuff Tear)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'barrow-ccf',             name: 'Barrow Classification (Carotid-Cavernous Fistula)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'borden-davf',            name: 'Borden Classification (Dural AV Fistula)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cognard-davf', name: 'Cognard Classification (Dural AV Fistula)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'zabramski',              name: 'Zabramski Classification (Cerebral Cavernous Malformation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kadish',                 name: 'Kadish Staging (Esthesioneuroblastoma)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mccormick',              name: 'McCormick Grade (Spinal Cord Function)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'atlanta-pancreatitis',    name: 'Revised Atlanta Severity (Acute Pancreatitis)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rop-stage',              name: 'ROP Stage (Retinopathy of Prematurity)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'anderson-montesano',     name: 'Anderson-Montesano (Occipital Condyle Fracture)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'traynelis',              name: 'Traynelis Classification (Atlanto-Occipital Dislocation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'powers-ratio', name: 'Powers Ratio (Atlanto-Occipital Dissociation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fielding-hawkins',        name: 'Fielding-Hawkins (Atlantoaxial Rotatory Subluxation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'reid-bronchiectasis',     name: 'Reid Classification (Bronchiectasis)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sade-retraction',        name: 'Sade Grade (Tympanic Membrane Retraction)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'brooker',                name: 'Brooker Classification (Heterotopic Ossification)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bado',                    name: 'Bado Classification (Monteggia Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nunley-vertullo',         name: 'Nunley-Vertullo Classification (Midfoot Sprain)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'leddy-packer',            name: 'Leddy-Packer Classification (Jersey Finger)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'stulberg',                name: 'Stulberg Classification (Perthes Residual Deformity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'boyd-griffin',            name: 'Boyd-Griffin Classification (Intertrochanteric Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'thompson-epstein',        name: 'Thompson-Epstein Classification (Posterior Hip Dislocation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'enneking',                name: 'Enneking Surgical Staging (Musculoskeletal Sarcoma)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'debakey',                 name: 'DeBakey Classification (Aortic Dissection)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gmfcs',                   name: 'GMFCS Level (Cerebral Palsy Gross Motor Function)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'waldenstrom-perthes',     name: 'Waldenstrom Staging (Legg-Calve-Perthes)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'crawford-taaa',           name: 'Crawford Classification (Thoracoabdominal Aortic Aneurysm)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'stamey-incontinence',      name: 'Stamey Grade (Stress Urinary Incontinence)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'letournel-acetabulum',      name: 'Judet-Letournel Classification (Acetabular Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bromage-scale',           name: 'Bromage Scale (Neuraxial Motor Block)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'brouet-cryoglobulinemia',  name: 'Brouet Classification (Cryoglobulinemia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'steinbrocker-ra',         name: 'Steinbrocker Functional Class (Rheumatoid Arthritis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'larsen-ra',               name: 'Larsen Grade (Rheumatoid Arthritis Radiographs)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gass-macular-hole',        name: 'Gass Staging (Macular Hole)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'yerdel-pvt',              name: 'Yerdel Grade (Portal Vein Thrombosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'todani-choledochal',      name: 'Todani Classification (Choledochal Cyst)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rastelli-avsd',           name: 'Rastelli Classification (Complete AVSD)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'glogau-photoaging',       name: 'Glogau Classification (Photoaging)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nash-moe-rotation',       name: 'Nash-Moe Grade (Vertebral Rotation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sfu-hydronephrosis',      name: 'SFU Grade (Hydronephrosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'spaulding-classification', name: 'Spaulding Classification (Device Reprocessing)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'spitz-atresia',           name: 'Spitz Classification (Esophageal Atresia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ahlback-knee-oa',         name: 'Ahlback Grade (Knee Osteoarthritis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wiltse-spondylolisthesis', name: 'Wiltse Classification (Spondylolisthesis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sdsg-spondylolisthesis', name: 'SDSG Classification (Lumbosacral Spondylolisthesis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'russell-taylor-subtroch',  name: 'Russell-Taylor Classification (Subtrochanteric Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vancouver-periprosthetic', name: 'Vancouver Classification (Periprosthetic Femoral Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pires-interprosthetic', name: 'Pires Classification (Interprosthetic Femur Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'paprosky-acetabular', name: 'Paprosky Classification (Acetabular Bone Loss)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'paprosky-femoral', name: 'Paprosky Classification (Femoral Bone Loss)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'barrack-cement',           name: 'Barrack Grade (Femoral Cement Mantle)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dejour-trochlea',          name: 'Dejour Classification (Trochlear Dysplasia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'samilson-prieto',          name: 'Samilson-Prieto Grade (Shoulder Dislocation Arthropathy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rockwood-ac',              name: 'Rockwood Classification (Acromioclavicular Joint Injury)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'neer-distal-clavicle', name: 'Modified Neer Classification (Distal Clavicle Fractures)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'robinson-clavicle', name: 'Robinson Classification (Clavicle Fractures)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bigliani-acromion',        name: 'Bigliani Classification (Acromion Morphology)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fernandez-radius',         name: 'Fernandez Classification (Distal Radius Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ruedi-allgower-pilon',     name: 'Ruedi-Allgower Classification (Tibial Pilon Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'severin-ddh',              name: 'Severin Classification (DDH Radiographic Outcome)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lateral-center-edge-angle', name: 'Lateral Center-Edge Angle of Wiberg (Hip Dysplasia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hattrup-johnson',          name: 'Hattrup-Johnson Grade (Hallux Rigidus)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lown-ectopy',              name: 'Lown Grade (Ventricular Ectopy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'intermacs-profile',        name: 'INTERMACS Profile (Advanced Heart Failure)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ranawat-myelopathy',       name: 'Ranawat Classification (Rheumatoid Cervical Myelopathy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lodwick-grade',            name: 'Lodwick Grade (Bone Lesion Aggressiveness)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'schobinger-avm',           name: 'Schobinger Staging (Peripheral AVM)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'narakas-obpp',             name: 'Narakas Classification (Obstetric Brachial Plexus Palsy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dorr-femur',               name: 'Dorr Classification (Proximal Femoral Morphology)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tegner-activity',          name: 'Tegner Activity Scale (Knee)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ludwig-hairloss',          name: 'Ludwig Scale (Female-Pattern Hair Loss)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'norwood-hairloss',         name: 'Norwood Scale (Male-Pattern Hair Loss)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'simpson-meningioma',       name: 'Simpson Grade (Meningioma Resection)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'metavir-fibrosis',         name: 'METAVIR Fibrosis Stage (Liver Biopsy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'metavir-activity',         name: 'METAVIR Activity Grade (Liver Biopsy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'jerger-tympanogram',       name: 'Jerger Tympanogram Type', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vhi10',                    name: 'Voice Handicap Index-10 (VHI-10)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sunnybrook-facial',        name: 'Sunnybrook Facial Grading System', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'banff-tcmr',               name: 'Banff Grade (Acute T Cell-Mediated Rejection)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'crafft',                   name: 'CRAFFT (Adolescent Substance-Use Screen)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vaizey',                   name: 'Vaizey Score (St Marks Fecal Incontinence)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'asrs',                     name: 'ASRS v1.1 Part A (Adult ADHD Screener)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ymrs',                     name: 'Young Mania Rating Scale (YMRS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'simpson-angus',            name: 'Simpson-Angus Scale (Drug-Induced Parkinsonism)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'asthma-control-test',      name: 'Asthma Control Test (ACT)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'pipp',                     name: 'PIPP (Premature Infant Pain Profile)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'childhood-act',            name: 'Childhood Asthma Control Test (c-ACT)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'eckardt',                  name: 'Eckardt Symptom Score (Achalasia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chicago-achalasia',      name: 'Chicago Classification (Achalasia Subtype)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'spigelman',                name: 'Spigelman Stage (Duodenal Polyposis in FAP)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pc-ptsd5',                 name: 'PC-PTSD-5 (Primary Care PTSD Screen for DSM-5)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'pcdai',                    name: 'PCDAI (Pediatric Crohn Disease Activity Index)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'scadding',                 name: 'Scadding Stage (Sarcoidosis Chest Radiograph)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'capd',                     name: 'CAPD (Cornell Assessment of Pediatric Delirium)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gray-weale',               name: 'Gray-Weale Carotid Plaque Type (Ultrasound Echogenicity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nsofa',                    name: 'nSOFA (Neonatal Sequential Organ Failure Assessment)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wayne-index',              name: 'Wayne Index (Clinical Diagnosis of Thyrotoxicosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mest-c',                   name: 'Oxford MEST-C (IgA Nephropathy Biopsy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'thwaites',                 name: 'Thwaites Index (Tuberculous vs Bacterial Meningitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vesikari',                 name: 'Vesikari Score (Gastroenteritis Episode Severity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ehit',                     name: 'EHIT Class (Endothermal Heat-Induced Thrombosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'columbia-fsgs',            name: 'Columbia Classification of FSGS (Biopsy Variant)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'renal-angina',             name: 'Renal Angina Index (Predicting Severe AKI in Children)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ridley-jopling',           name: 'Ridley-Jopling Classification (Leprosy Spectrum)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'capthus',                  name: 'CaPTHUS Score (Single-Gland Primary Hyperparathyroidism)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hardman',                  name: 'Hardman Index (Ruptured Abdominal Aortic Aneurysm)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'alsfrs-r',                 name: 'ALSFRS-R (ALS Functional Rating Scale, Revised)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'neos',                     name: 'NEOS Score (Anti-NMDAR Encephalitis One-Year Status)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'isl-lymphedema',           name: 'ISL Lymphedema Staging (Stage and Volume Severity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ishlt-rejection',          name: 'ISHLT Grade (Cardiac Acute Cellular Rejection)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rachs1',                   name: 'RACHS-1 (Congenital Heart Surgery Risk Category)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'twstrs-severity',          name: 'TWSTRS Severity Subscale (Cervical Dystonia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'save-score',               name: 'SAVE Score (Survival After Veno-arterial ECMO)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nems',                     name: 'NEMS (Nine Equivalents of Nursing Manpower Use)', group: 'G', audiences: ['clinicians', 'nursing-icu', 'educators'], clinical: true },
  { id: 'palm-coein',               name: 'FIGO PALM-COEIN (Abnormal Uterine Bleeding Causes)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rasrm-stage',              name: 'Revised ASRM Stage (Endometriosis, from a Total)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'brue',                     name: 'BRUE Lower-Risk Criteria (Brief Resolved Unexplained Event)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ppm-eoai',                 name: 'Patient-Prosthesis Mismatch (Indexed Effective Orifice Area)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'poseidon',                 name: 'POSEIDON Classification (Low-Prognosis Patients in ART)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'glass-stage',              name: 'GLASS Anatomic Stage (Chronic Limb-Threatening Ischemia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'irecist',                  name: 'iRECIST Time-Point Response (Immunotherapy Trials)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mrecist', name: 'mRECIST Response (Hepatocellular Carcinoma)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'snot22',                   name: 'SNOT-22 (Sino-Nasal Outcome Test)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'puqe24',                   name: 'PUQE-24 (Nausea and Vomiting of Pregnancy)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'gags',                     name: 'GAGS (Global Acne Grading System)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'thi',                      name: 'THI (Tinnitus Handicap Inventory)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'vasi',                     name: 'VASI (Vitiligo Area Scoring Index)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mswat',                    name: 'mSWAT (Skin Tumor Burden, Mycosis Fungoides)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'osdi',                     name: 'OSDI (Ocular Surface Disease Index)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'erez-dic',                 name: 'Erez Pregnancy-Specific DIC Score', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'anaqeeb-aeeg',             name: 'al Naqeeb aEEG Amplitude Classification', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'spadi',                    name: 'SPADI (Shoulder Pain and Disability Index)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'scp-pushing',              name: 'Scale for Contraversive Pushing (Pusher Behavior)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mayo-adpkd',               name: 'Mayo Imaging Classification of ADPKD', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'propkd',                   name: 'PROPKD Score (Renal Survival in ADPKD)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lupus-nephritis-indices',  name: 'Modified NIH Activity and Chronicity Indices (Lupus Nephritis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nih-cpsi',                 name: 'NIH-CPSI (Chronic Prostatitis Symptom Index)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'igcccg',                   name: 'IGCCCG Prognostic Group (Metastatic Germ Cell Cancer)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'thakar-aki',               name: 'Cleveland Clinic (Thakar) Score, Dialysis-Requiring ARF After Cardiac Surgery', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gapp',                     name: 'GAPP Grade (Pheochromocytoma and Paraganglioma)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'global-ards',              name: 'New Global Definition of ARDS (2024)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'e-faced',                  name: 'E-FACED Score (Bronchiectasis Exacerbation Risk)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'heaven-criteria',          name: 'HEAVEN Criteria (Difficult Emergency Airway)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mapi-asthma',              name: 'Modified Asthma Predictive Index (mAPI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'compera-2',                name: 'COMPERA 2.0 Four-Stratum PAH Risk', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'peradeniya-op',            name: 'POP Scale (Organophosphate Poisoning Severity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1996: the IPCS/EAPCCT chart WHO publishes; parked by spec-v162, not blocked.
  { id: 'poisoning-severity-score', name: 'Poisoning Severity Score (PSS, IPCS/EAPCCT)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ablett-tetanus',           name: 'Ablett Classification (Tetanus Severity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'magic-gvhd',               name: 'MAGIC Acute GVHD Staging and Grading', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nancy-index',              name: 'Nancy Histological Index (Ulcerative Colitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'robarts-index',            name: 'Robarts Histopathology Index (Ulcerative Colitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ehra-af',                  name: 'Modified EHRA Symptom Scale (Atrial Fibrillation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'shanghai-brugada',         name: 'Shanghai Score System (Brugada Syndrome Diagnosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'arvc-tfc',               name: '2010 Task Force Criteria (ARVC Diagnosis)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hlh-2004',                 name: 'HLH-2004 Diagnostic Criteria (Hemophagocytic Lymphohistiocytosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nac-attr-stage',           name: 'NAC / Gillmore Stage (Transthyretin Cardiac Amyloidosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ebmt-score',               name: 'EBMT Risk Score (Allogeneic Stem Cell Transplant)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rucam',                    name: 'RUCAM (Drug- and Herb-Induced Liver Injury Causality)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'up-to-seven',              name: 'Up-to-Seven Criteria (HCC Liver Transplant, Metroticket)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'qpitt',                    name: 'Quick Pitt (qPitt) Bacteremia Score', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bologna-por',              name: 'ESHRE Bologna Criteria (Poor Ovarian Response)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sternbach',                name: 'Sternbach Criteria (Serotonin Syndrome)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ffs-1996',                 name: 'Five-Factor Score 1996 (Systemic Necrotizing Vasculitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'heffner',                  name: 'Heffner Criteria (Pleural Exudate, No Serum Sample)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'amsterdam-ii',             name: 'Amsterdam II Criteria (Lynch Syndrome)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bethesda',                 name: 'Revised Bethesda Guidelines (MSI Testing)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'arc-hbr',                  name: 'ARC-HBR Criteria (High Bleeding Risk after PCI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acef',                     name: 'ACEF and ACEF II (Cardiac Surgery Mortality Risk)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lepine',                   name: 'Lepine Criteria (Pleural Exudate, No Serum Sample)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'panc3',                    name: 'PANC 3 Score (Severe Acute Pancreatitis at Admission)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'jta-thyroid-storm',        name: 'JTA Criteria (Thyroid Storm, TS1 and TS2)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'myxedema-coma',            name: 'Myxedema Coma Diagnostic Score', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fisher-grade',             name: 'Fisher Grade (Original, Subarachnoid Hemorrhage CT)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pollock-flickinger',       name: 'Pollock-Flickinger Score (AVM Radiosurgery Outcome)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vras',                     name: 'Virginia Radiosurgery AVM Scale (VRAS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bauer-score',              name: 'Bauer and Modified Bauer Score (Skeletal Metastases)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bilsky-escc',              name: 'Bilsky ESCC Scale (Epidural Spinal Cord Compression)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'harrington-acetabular',    name: 'Harrington Classification (Periacetabular Metastases)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'katagiri',                 name: 'New Katagiri Score (Skeletal Metastasis Survival)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v607: modified Sartorius score for hidradenitis suppurativa. lib/sartorius-hs-v607.js,
  // RV607. Cluster completion: hurley-stage and ihs4 were both present and the third member
  // of that trio was not. Verified absent (spec-v85 6.2, incl. MCP adapters). Weights >= 2-source
  // verified (spec-v97); the severity bands are single-sourced and are REPORTED, NOT APPLIED.
  // Measures extent only; does not diagnose or order (spec-v11 5.3).
  { id: 'sartorius-hs',             name: 'Modified Sartorius Score (Hidradenitis Suppurativa)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v608: Zulewski clinical score for hypothyroidism. lib/zulewski-v608.js, RV608.
  // Predecessor/successor gap: the items were originally chosen by Billewicz. Verified absent
  // (spec-v85 6.2, incl. MCP adapters). Items, the under-55 age correction and the bands are
  // >= 2-source verified (spec-v97); validation-cohort predictive values are single-sourced and
  // are NOT reported. Rates suspicion only; does not diagnose or dose (spec-v11 5.3).
  { id: 'zulewski',                 name: 'Zulewski Clinical Score (Hypothyroidism)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v609: Hijdra sum score for blood burden after SAH. lib/hijdra-v609.js, RV609.
  // Cluster completion: fisher-grade, modified-fisher and ogilvy-carter ship; the quantitative
  // member did not. NOTE the "Claassen scale" was checked and REJECTED as a second eponym for
  // modified-fisher. Verified absent (spec-v85 6.2, incl. MCP adapters). Sites, level wording
  // and subtotals >= 2-source verified (spec-v97); study thresholds reported, NOT applied.
  // Quantifies blood only; does not diagnose or grade clinical severity (spec-v11 5.3).
  { id: 'hijdra',                   name: 'Hijdra Sum Score (SAH Blood Burden)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v610: Edinburgh CT criteria for CAA-associated lobar ICH. lib/edinburgh-caa-v610.js,
  // RV610. Companion on a different MODALITY to boston-caa, which needs MRI. Verified absent
  // (spec-v85 6.2, incl. MCP adapters). Both versions >= 2-source verified (spec-v97); where a
  // secondary restatement conflicts with the derivation paper the derivation paper is followed
  // and the conflict is stated. Estimates a cause only; does not diagnose (spec-v11 5.3).
  { id: 'edinburgh-caa',            name: 'Edinburgh CT Criteria (CAA-Associated Lobar ICH)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v611: Fried frailty phenotype. lib/fried-frailty-v611.js, RV611. PREDECESSOR gap -
  // frail-scale, sof-frailty-index, prisma-7 and groningen-frailty-indicator are all derived
  // from or simplified out of this one. Verified absent (spec-v85 6.2, incl. MCP adapters);
  // the `fried` prose hits were Friedman and Friedewald. All 8 grip cut-points, both height
  // thresholds and both walk times >= 2-source verified (spec-v97). Classifies a phenotype;
  // does not diagnose, measure disability, or clear for surgery (spec-v11 5.3).
  { id: 'fried-frailty',            name: 'Fried Frailty Phenotype',                             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v612: University of Texas diabetic foot wound classification. lib/ut-diabetic-foot-v612.js,
  // RV612. THIN-CLUSTER gap: the catalog had wifi (limb THREAT in CLTI) and no diabetic foot ULCER
  // classification at all. Verified absent (spec-v85 6.2, incl. MCP adapters). Grades and stages
  // >= 2-source verified (spec-v97); the Wagner grade table is deliberately NOT reproduced because
  // renderings conflict at grade 2, and per-cell outcome percentages are single-sourced and withheld.
  // Describes an ulcer; does not diagnose or decide treatment (spec-v11 5.3).
  { id: 'ut-diabetic-foot',         name: 'University of Texas Diabetic Foot Wound Classification', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v613: PEDIS classification and score (IWGDF). lib/pedis-v613.js, RV613. Companion with a
  // DIFFERENT SHAPE to sinbad-score (sums 0-6) and ut-diabetic-foot (does not sum). Verified absent
  // (spec-v85 6.2, incl. MCP adapters). Categories, grade counts and the grade-to-score offset
  // >= 2-source verified (spec-v97). Research classification; prognostic value in ordinary practice
  // is not established, and it does not diagnose or decide treatment (spec-v11 5.3).
  { id: 'pedis',                    name: 'PEDIS Classification and Score (Diabetic Foot)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v614: Ocular Trauma Score. lib/ocular-trauma-score-v614.js, RV614. Whole-concept gap in an
  // otherwise well-covered eye cluster - no prognostic score for serious eye injury existed.
  // Verified absent (spec-v85 6.2, incl. MCP adapters). Bases, deductions, band edges and all 25
  // probabilities >= 2-source verified (spec-v97). Raw scores BELOW the published floor of 0 are
  // reachable and return no category rather than clamping. Group-level distribution only; never
  // supports enucleation or withholding repair (spec-v11 5.3).
  { id: 'ocular-trauma-score',      name: 'Ocular Trauma Score (Visual Outcome After Eye Injury)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v615: AREDS simplified severity scale (AMD). lib/areds-v615.js, RV615. WHOLE-CONCEPT gap -
  // "macular degeneration" and "drusen" were both zero-hit. Verified absent (spec-v85 6.2, incl. MCP
  // adapters). Per-eye assignment, both conditional rules and all five risks >= 2-source verified
  // (spec-v97). Group-level 5-year risk only; does not diagnose, grade existing disease, or decide
  // supplementation or injection (spec-v11 5.3).
  { id: 'areds',                    name: 'AREDS Simplified Severity Scale (Macular Degeneration)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v616: Frisen papilledema grading scale. lib/frisen-v616.js, RV616. WHOLE-CONCEPT gap -
  // "papilledema", "optic disc" and "intracranial hypertension" were all zero-hit. Verified absent
  // (spec-v85 6.2, incl. MCP adapters). All six grades and their boundaries >= 2-source verified
  // (spec-v97). The grade is DERIVED from findings and the cumulative rule is ENFORCED: contradictory
  // findings return no grade. Grades a disc appearance only - never an intracranial pressure, and
  // never a decision about imaging, lumbar puncture or treatment (spec-v11 5.3).
  { id: 'frisen',                   name: 'Frisen Scale (Papilledema Grading)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v617: WHO oral mucositis (oral toxicity) scale. lib/who-mucositis-v617.js, RV617.
  // WHOLE-CONCEPT gap - "mucositis" and "stomatitis" were both zero-hit. Verified absent
  // (spec-v85 6.2, incl. MCP adapters). All five grades >= 2-source verified (spec-v97).
  // The scale conflates appearance (grades 0-2) with oral intake (grades 2-4), so the tile
  // returns appearanceIgnored and flags limited intake with a normal mucosa. Grades a toxicity
  // for reporting; decides no feeding, analgesia or treatment change (spec-v11 5.3).
  { id: 'who-mucositis',            name: 'WHO Oral Mucositis Grade',                            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v618: EREFS endoscopic reference score (eosinophilic esophagitis). lib/erefs-v618.js,
  // RV618. WHOLE-CONCEPT gap - "eosinophilic esophagitis" was zero-hit. Verified absent
  // (spec-v85 6.2, incl. MCP adapters). Features, maxima and the separate-region 0-9/0-18
  // structure >= 2-source verified (spec-v97); the furrows range resolved 2-to-1 in favor of
  // 0-2. Rings descriptors WITHHELD (single-sourced) and the exudate 10% boundary disclosed at
  // that grade only. No validated bands. Describes appearance; a biopsy diagnoses (spec-v11 5.3).
  { id: 'erefs',                    name: 'EREFS Endoscopic Reference Score (Eosinophilic Esophagitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v145 (Wave 8 of spec-v100): five orthopedic risk / osteoarthritis
  // instruments beside the v144 fracture-classification cluster and the existing
  // ottawa-knee / ottawa-ankle ED rules. Per the spec-v100 §2 classification
  // clarification the Frykman/Mirels/Kellgren-Lawrence tiles consume the
  // clinician's read of the film (joint involvement, lesion factors, grade) and
  // compute a class/score; pittsburgh-knee-rule is entry-gated boolean logic;
  // compartment-delta-pressure (Group E) is a guarded subtraction with the
  // < 30 mmHg fasciotomy flag. views/group-v145.js, lib/ortho-v145.js (RV145).
  { id: 'frykman-classification', name: 'Frykman Classification (distal radius)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mirels-score',           name: 'Mirels Score (impending pathologic fracture)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kellgren-lawrence',      name: 'Kellgren-Lawrence Osteoarthritis Grade',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cpak', name: 'CPAK Classification (Knee Alignment Phenotype)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'outerbridge-cartilage',  name: 'Outerbridge Cartilage Grade (0-IV)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'isakos-meniscal', name: 'ISAKOS Classification (Meniscal Tears)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'icrs-cartilage',         name: 'ICRS Cartilage Lesion Grade (0-4)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cormack-lehane',         name: 'Cormack-Lehane Laryngoscopy Grade',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'clark-level',            name: 'Clark Level (Melanoma Invasion)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pittsburgh-knee-rule',   name: 'Pittsburgh Knee Rules (knee-radiograph indication)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'compartment-delta-pressure', name: 'Compartment Delta Pressure (fasciotomy threshold)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v146 (Wave 8 of spec-v100): five spinal tumor / trauma classification
  // instruments. The catalog has the brain/cerebrovascular neurosurgical scores
  // (ich-score, hunt-hess-wfns, nihss) but no spinal instability, spinal-
  // metastasis, or spinal-trauma scores. Per the spec-v100 §2 classification
  // clarification each tile consumes the clinician's read of the CT/MRI/exam as
  // bounded selects and computes a weighted-sum score + the source's management
  // interpretation; none is a no-input reference table. views/group-v146.js,
  // lib/spine-v146.js (RV146).
  { id: 'sins-score',         name: 'Spinal Instability Neoplastic Score (SINS)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tokuhashi-revised',  name: 'Revised Tokuhashi Score (metastatic spine prognosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tomita-score',       name: 'Tomita Score (spinal-metastasis surgical strategy)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tlics-score',        name: 'Thoracolumbar Injury Classification & Severity (TLICS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'slic-score',         name: 'Subaxial Cervical Spine Injury Classification (SLIC)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v147 (Wave 8 of spec-v100): seven rheumatology disease-activity and
  // classification instruments that fill confirmed gaps beside the das28 anchor.
  // CDAI/SDAI are the lab-light/CRP DAS28 companions; the 2010 ACR/EULAR RA,
  // 2015 gout, CASPAR, and 2016 fibromyalgia criteria are the standard
  // classification rules; SLEDAI-2K is the SLE activity index. Per the spec-v100
  // §2 classification clarification each tile consumes the clinician's read of
  // the joint exam, serology, synovial fluid, and imaging and computes a score /
  // classification; none is a no-input reference table. views/group-v147.js,
  // lib/rheum-v147.js (RV147).
  { id: 'cdai-ra',            name: 'CDAI (Clinical Disease Activity Index, rheumatoid arthritis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sdai-ra',            name: 'SDAI (Simplified Disease Activity Index, rheumatoid arthritis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acr-eular-2010-ra',  name: '2010 ACR/EULAR Rheumatoid Arthritis Classification Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sledai-2k',          name: 'SLEDAI-2K (SLE Disease Activity Index 2000)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gout-acr-eular-2015', name: '2015 ACR/EULAR Gout Classification Criteria',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'caspar',             name: 'CASPAR Criteria for Psoriatic Arthritis',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fibromyalgia-acr-2016', name: '2016 Revised ACR Fibromyalgia Criteria',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v148 (Wave 8 of spec-v100, the CLOSING spec): seven deterministic
  // rheumatology, palliative, and pharmacy instruments. ASDAS is the
  // spondyloarthritis activity score; FFS-2011 the vasculitis prognosis; the
  // 2022 ACR/EULAR GCA criteria the giant-cell-arteritis classification; PPI and
  // PaP the free palliative-prognosis substitutes; the opioid converter an
  // equianalgesic rotation calculator (distinct from the surveillance opioid-mme);
  // Naranjo the ADR causality scale. Per the spec-v100 §2 classification
  // clarification each tile consumes the clinician's bounded inputs and computes a
  // score / classification / converted dose; none is a no-input reference table.
  // The proposed eighth tile (valproate-correction) is DEFERRED (docs/spec-v148.md
  // §7.1: spec citation error + free-fraction table not cross-verifiable to >=2
  // sources + documented clinical inaccuracy). views/group-v148.js,
  // lib/rheum-v148.js (RV148).
  { id: 'asdas',              name: 'ASDAS (Ankylosing Spondylitis Disease Activity Score)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ffs-2011',           name: 'Five-Factor Score (FFS-2011, systemic vasculitis prognosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gca-acr-eular-2022', name: '2022 ACR/EULAR Giant Cell Arteritis Classification Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'takayasu-acr-eular-2022', name: '2022 ACR/EULAR Takayasu Arteritis Classification Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gpa-acr-eular-2022', name: '2022 ACR/EULAR Granulomatosis with Polyangiitis Classification Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mpa-acr-eular-2022', name: '2022 ACR/EULAR Microscopic Polyangiitis Classification Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'egpa-acr-eular-2022', name: '2022 ACR/EULAR Eosinophilic Granulomatosis with Polyangiitis Classification Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'yamaguchi-aosd', name: 'Yamaguchi Criteria (Adult-Onset Still Disease)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'oswestry-odi', name: 'Oswestry Disability Index (ODI)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'slums', name: 'SLUMS Exam (St. Louis University Mental Status)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cheops', name: 'CHEOPS (Pediatric Postoperative Pain Scale)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mccormack-lsc', name: 'McCormack Load-Sharing Classification (Spine Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'schenck-knee', name: 'Schenck Classification (Knee Dislocation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'weiss-adrenal', name: 'Weiss System (Adrenocortical Carcinoma)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nottingham-grade', name: 'Nottingham Histologic Grade (Breast Cancer)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fnclcc-grade', name: 'FNCLCC Grade (Soft-Tissue Sarcoma)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'van-nuys-vnpi', name: 'Van Nuys Prognostic Index (USC/VNPI, DCIS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'who-isup-renal-grade', name: 'WHO/ISUP Nucleolar Grade (Renal Cell Carcinoma)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'peritoneal-cancer-index', name: 'Peritoneal Cancer Index (Sugarbaker PCI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'completeness-cytoreduction', name: 'Completeness of Cytoreduction (CC) Score', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'isgps-popf', name: 'ISGPS Postoperative Pancreatic Fistula Grade (2016)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'isgls-phlf', name: 'ISGLS Post-Hepatectomy Liver Failure Grade', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'isgls-bile-leak', name: 'ISGLS Bile Leak Grade', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'isgps-dge', name: 'ISGPS Delayed Gastric Emptying Grade', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pass-pheo', name: 'PASS (Pheochromocytoma Histologic Score)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'push-tool', name: 'PUSH Tool (Pressure Ulcer Scale for Healing)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lichtiger-index', name: 'Lichtiger Index (Ulcerative Colitis Activity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'diastolic-function-ase', name: 'LV Diastolic Function (ASE 2016, normal EF)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cleveland-constipation', name: 'Cleveland Clinic Constipation Score (Wexner)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vhwg-hernia', name: 'VHWG Grade (Ventral Hernia SSO Risk)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fgsi', name: 'FGSI (Fournier Gangrene Severity Index)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cac-agatston', name: 'Coronary Artery Calcium (Agatston) Score', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'walter-index', name: 'Walter Index (1-Year Mortality After Hospitalization)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ottawa-bowel-prep', name: 'Ottawa Bowel Preparation Scale (Colonoscopy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acr-eular-boolean', name: 'ACR/EULAR Boolean Remission (Rheumatoid Arthritis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mda-psoriatic', name: 'Minimal Disease Activity (MDA, Psoriatic Arthritis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'heckerling-pneumonia', name: 'Heckerling Pneumonia Prediction Rule', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'osi-onychomycosis', name: 'Onychomycosis Severity Index (OSI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'asrm-mania', name: 'Altman Self-Rating Mania Scale (ASRM)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'lund-kennedy', name: 'Lund-Kennedy Endoscopic Score (Rhinosinusitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mcmahon-rhabdo', name: 'McMahon Score (Rhabdomyolysis Risk)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'meld3', name: 'MELD 3.0 (Liver Disease Severity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gerdq', name: 'GerdQ (Reflux Disease Questionnaire)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'kobayashi-kawasaki', name: 'Kobayashi Score (IVIG Resistance, Kawasaki)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sano-kawasaki', name: 'Sano Score (IVIG Resistance, Kawasaki)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wang-bronchiolitis', name: 'Wang Bronchiolitis Respiratory Score', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'effective-osmolality', name: 'Effective Serum Osmolality (Tonicity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fractional-excretion-potassium', name: 'Fractional Excretion of Potassium (FEK)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'free-androgen-index', name: 'Free Androgen Index (FAI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ucsf-hcc', name: 'UCSF Criteria (HCC Liver Transplant)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'elemental-iron-ingested', name: 'Elemental Iron Ingested (Toxic Dose)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'downton-fall-risk', name: 'Downton Fall Risk Index', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'elderly-mobility-scale', name: 'Elderly Mobility Scale (EMS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'edmonton-frail-scale', name: 'Edmonton Frail Scale (EFS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'posas-observer-scar', name: 'POSAS Observer Scale (Scar Assessment)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'posas-patient-scar', name: 'POSAS Patient Scale (Scar Assessment)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'conley-fall-risk', name: 'Conley Fall Risk Scale', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'interchest', name: 'INTERCHEST Rule (Chest Pain, CAD)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cobb-angle', name: 'Cobb Angle (Scoliosis Severity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'manning-ibs', name: 'Manning Criteria (IBS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'framingham-hf-criteria', name: 'Framingham Criteria (Heart Failure Dx)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'qcsi', name: 'Quick COVID-19 Severity Index (qCSI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fab', name: 'Frontal Assessment Battery (FAB)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'malt-ipi', name: 'MALT-IPI (MALT Lymphoma Prognosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sad-persons', name: 'SAD PERSONS Scale (Suicide Risk Screen)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'edinburgh-claudication', name: 'Edinburgh Claudication Questionnaire', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'reimers-migration-percentage', name: 'Reimers Migration Percentage (Hip)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'caton-deschamps', name: 'Caton-Deschamps Index (Patellar Height)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'blackburne-peel', name: 'Blackburne-Peel Index (Patellar Height)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pi-ll-mismatch', name: 'PI-LL Mismatch (Spinopelvic Alignment)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'leeds-enthesitis-index', name: 'Leeds Enthesitis Index (LEI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'amsler-krumeich', name: 'Amsler-Krumeich Staging (Keratoconus)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'meniere-aao-hns', name: 'AAO-HNS Meniere Hearing Stage', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'opioid-risk-tool', name: 'Opioid Risk Tool (ORT)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'g8-geriatric', name: 'G8 Geriatric Screening', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ausdrisk', name: 'AUSDRISK (Type 2 Diabetes Risk)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mna-sf', name: 'MNA-SF (Mini Nutritional Assessment)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eoss', name: 'Edmonton Obesity Staging System (EOSS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'prostate-health-index', name: 'Prostate Health Index (phi)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bewe', name: 'BEWE (Erosive Tooth Wear)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dmft-caries', name: 'DMFT Caries Index', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dean-fluorosis-cfi', name: 'Community Fluorosis Index (Dean)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'icdas-caries', name: 'ICDAS Caries Codes', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pai-periapical', name: 'Periapical Index (PAI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'jemt-papilla', name: 'Jemt Papilla Index (Implant)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nordland-tarnow-papilla', name: 'Nordland-Tarnow Papilla Loss', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'peri-implant-status', name: 'Peri-Implant Case Definitions (2017)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hamp-furcation', name: 'Hamp Furcation Degree', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pufa-index', name: 'PUFA Index (Untreated Caries)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bolton-ratio', name: 'Bolton Tooth-Size Ratio', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eichner-index', name: 'Eichner Index (Occlusal Support)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kotlow-ankyloglossia', name: 'Kotlow Ankyloglossia Class', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ohat-oral-health', name: 'Oral Health Assessment Tool (OHAT)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'turesky-plaque', name: 'Turesky Plaque Index (TQHPI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'veau-cleft', name: 'Veau Cleft Palate Class', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'essex-lopresti-calcaneal', name: 'Essex-Lopresti Calcaneal Fracture', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'paed-delirium', name: 'PAED Emergence Delirium Scale', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'watcha-emergence', name: 'Watcha Emergence Agitation Scale', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'glenoid-track', name: 'Glenoid Track (Hill-Sachs On/Off-Track)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'thomazeau-occupation', name: 'Thomazeau Occupation Ratio', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pederson-difficulty', name: 'Pederson Difficulty (Third Molar)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ellis-tooth-fracture', name: 'Ellis Dental Fracture Class', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kennedy-edentulous', name: 'Kennedy Classification (RPD)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'angle-malocclusion', name: 'Angle Classification (Malocclusion)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'plaque-control-record', name: 'Plaque Control Record', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'periodontitis-stage-grade', name: 'Periodontitis Staging and Grading (2017 World Workshop)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bpe-periodontal', name: 'Basic Periodontal Examination (BPE)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'loe-silness-gingival-index', name: 'Loe-Silness Gingival Index', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'silness-loe-plaque-index', name: 'Silness-Loe Plaque Index', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ohi-s', name: 'Simplified Oral Hygiene Index (OHI-S)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'miller-gingival-recession', name: 'Miller Gingival Recession Class', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cairo-recession', name: 'Cairo Classification (Gingival Recession)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'glickman-furcation', name: 'Glickman Furcation Grade', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'isi', name: 'Insomnia Severity Index (ISI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fois', name: 'Functional Oral Intake Scale (FOIS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hhie-s', name: 'HHIE-S (Hearing Handicap Screen)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'abc-scale', name: 'ABC Balance Confidence Scale', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sds-dependence', name: 'Severity of Dependence Scale (SDS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ibfat', name: 'Infant Breastfeeding Assessment (IBFAT)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fss', name: 'Fatigue Severity Scale (FSS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cbi', name: 'Copenhagen Burnout Inventory (CBI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'olbi', name: 'Oldenburg Burnout Inventory (OLBI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pss10', name: 'PSS-10 (Perceived Stress Scale)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chalder-fatigue', name: 'Chalder Fatigue Scale (CFQ-11)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'phq15', name: 'PHQ-15 Somatic Symptom Severity', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'k6', name: 'Kessler K6 Psychological Distress', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'smast', name: 'Short Michigan Alcoholism Screening Test (SMAST)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'cage-aid', name: 'CAGE-AID (Alcohol & Drug Screen)', group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'masaoka-koga', name: 'Masaoka-Koga Staging (Thymoma)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'palliative-prognostic-index', name: 'Palliative Prognostic Index (PPI)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'palliative-prognostic-score', name: 'Palliative Prognostic Score (PaP)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'opioid-conversion',  name: 'Opioid Equianalgesic Conversion (rotation calculator)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'benzodiazepine-equivalence', name: 'Benzodiazepine Dose Equivalence (tapering converter)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'naranjo',            name: 'Naranjo Adverse Drug Reaction Probability Scale',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v151 (the first implementation spec of the spec-v150 Post-Parity
  // Coverage program): four deterministic dermatology severity instruments -
  // dermatology had no scored-severity tile in the live catalog. PASI is the
  // psoriasis index that gates biologics; EASI and SCORAD are the two competing
  // atopic-dermatitis indices (EASI's region weights are age-branched); DLQI is
  // the universal skin quality-of-life score. Per the spec-v100 §2 classification
  // clarification each tile consumes the clinician's / patient's bounded read of
  // the exam and computes a region/item-weighted score + band; none is a no-input
  // reference table. views/group-v151.js, lib/derm-v151.js (RV151).
  { id: 'pasi',               name: 'PASI (Psoriasis Area and Severity Index)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'easi',               name: 'EASI (Eczema Area and Severity Index)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'scorad',             name: 'SCORAD (SCORing Atopic Dermatitis)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dlqi',               name: 'DLQI (Dermatology Life Quality Index)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v152 (the second implementation spec of the spec-v150 Post-Parity
  // Coverage program): five predictive energy-expenditure equations - the
  // catalog had nutrition screening (must/nrs2002/nutric) and a weight-based
  // icu-nutrition-target, but no predictive resting/total energy-expenditure
  // regression (the number a dietitian starts from). Mifflin-St Jeor (the
  // ambulatory standard), Harris-Benedict (the classic comparator), and
  // Katch-McArdle (lean-mass) are Group E math; Penn State and Ireton-Jones are
  // the ventilated-ICU equations in Group F (nutrition-support context). Each
  // consumes the bounded anthropometrics and computes a predicted kcal/day; none
  // is a no-input reference table. views/group-v152.js, lib/nutrition-energy-v152.js (RV152).
  { id: 'mifflin-st-jeor',    name: 'Mifflin-St Jeor Resting Energy Expenditure',       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'harris-benedict',    name: 'Harris-Benedict Basal Energy Expenditure (revised)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'katch-mcardle',      name: 'Katch-McArdle Basal Metabolic Rate (lean-mass)',   group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'schofield',          name: 'Schofield Basal Metabolic Rate (age-banded)',      group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'penn-state-ree',     name: 'Penn State Equation (ventilated REE)',              group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ireton-jones',       name: 'Ireton-Jones Energy Equation',                     group: 'F', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v153 (the third implementation spec of the spec-v150 Post-Parity
  // Coverage program): three deterministic urology / men's-health patient-
  // reported symptom scores - the catalog carried the urologic oncology math
  // (psa-density/velocity/doubling-time, prostate-volume, gleason-grade-group,
  // damico-prostate-risk, capra-score) and stone scores but NONE of the
  // symptom-score PROs that drive benign-disease management. IPSS/AUA-SI is the
  // BPH/LUTS standard, IIEF-5 (SHIM) is the abridged erectile-dysfunction
  // screen, and OABSS is the overactive-bladder score (with an urgency >= 2
  // diagnostic gate). Per the spec-v100 §2 classification clarification each
  // tile consumes the patient's bounded self-report and computes an item-summed
  // score + band; none is a no-input reference table. views/group-v153.js,
  // lib/urology-v153.js (RV153).
  { id: 'ipss',               name: 'IPSS / AUA Symptom Index (prostate / LUTS)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iief5',              name: 'IIEF-5 / SHIM (erectile dysfunction)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'oabss',              name: 'OABSS (Overactive Bladder Symptom Score)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v154 (the fourth implementation spec of the spec-v150 Post-Parity
  // Coverage program): four performance-based function / falls / palliative
  // instruments - the catalog carried fall RISK-prediction scores (morse-falls,
  // hendrich-ii) and frailty screens but no performance-based mobility/balance
  // measure, and palliative care had ecog-karnofsky but not the Palliative
  // Performance Scale that anchors hospice eligibility. Berg Balance and Tinetti
  // POMA are the standard balance/gait batteries, TUG is the single-most-used
  // bedside mobility screen (CDC STEADI threshold), and PPSv2 is the hospice-
  // eligibility functional anchor (read-leftward column rule). Per the spec-v100
  // §2 doctrine each consumes the measured performance and computes a score,
  // threshold flag, or level; none is a no-input reference table.
  // views/group-v154.js, lib/function-v154.js (RV154).
  { id: 'berg-balance',       name: 'Berg Balance Scale (BBS)',                         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tug',                name: 'Timed Up & Go (TUG)',                              group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tinetti-poma',       name: 'Tinetti POMA (mobility & gait)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pps',                name: 'Palliative Performance Scale (PPSv2)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v155 (the fifth implementation spec of the spec-v150 Post-Parity
  // Coverage program): four suite-completion tiles, each plugging a named hole
  // in an otherwise-complete suite. The lymphoma-index suite (nccn-ipi, r-ipi,
  // flipi) had no mantle-cell index; the UGI-bleed suite (gbs, rockall, aims65,
  // oakland) had no endoscopic-stigmata anchor; wifi grades limb threat but the
  // diabetic-foot wound-grading systems were absent. mipi is a closed-form
  // continuous index (log domain guarded); forrest / wagner-dfu /
  // university-texas-dfu are deterministic input -> class mappings (spec-v100 §2
  // classification clarification). PRECISE-DAPT is DEFERRED under the spec-v97
  // >= 2-source rule (a non-transcribable restricted-cubic-spline nomogram),
  // parked with crib-ii / gail-bcrat. views/group-v155.js, lib/suites-v155.js
  // (RV155).
  { id: 'mipi',               name: 'MIPI (Mantle Cell Lymphoma Prognostic Index)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wagner-dfu',         name: 'Wagner Diabetic Foot Ulcer Grade',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v156 (the sixth and CLOSING implementation spec of the spec-v150
  // Post-Parity Coverage program): four tiles that complete the rheumatology
  // patient-reported axis and the obstetric cesarean-audit standard. v147/v148
  // shipped the physician-derived rheumatology activity scores (cdai-ra,
  // sdai-ra, sledai-2k, asdas, ffs-2011); v156 completes the PATIENT-reported
  // axial-SpA axis (basdai activity, basfi function) and adds the standard
  // Sjögren systemic-activity index (essdai); robson is the WHO-endorsed
  // cesarean-audit classifier beside meows / bishop. basdai/basfi/essdai are
  // bounded means / weighted sums; robson is a deterministic input -> group
  // mapping where every valid combination resolves to exactly one of the ten
  // groups (spec-v100 §2 classification clarification). views/group-v156.js,
  // lib/rheum-ob-v156.js (RV156). Closes the Post-Parity Coverage program.
  { id: 'basdai',             name: 'BASDAI (Ankylosing Spondylitis Disease Activity)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'basfi',              name: 'BASFI (Ankylosing Spondylitis Functional Index)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'haq-di',             name: 'HAQ-DI (Health Assessment Questionnaire Disability Index)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'asas-axspa',         name: 'ASAS Axial Spondyloarthritis Classification',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'asas-ibp', name: 'ASAS Inflammatory Back Pain Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'essdai',             name: 'ESSDAI (Sjögren Disease Activity Index)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'robson',             name: 'Robson Ten-Group Classification (cesarean audit)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v158 (first feature spec of the spec-v157 Subspecialty Depth program):
  // five echocardiography quantification computes that fill the program headline
  // gap - echo had only aortic-valve-area despite being one of the most-performed
  // studies in medicine. Each is closed-form arithmetic over the operator's 2D /
  // Doppler measurements with published severity partitions (spec-v100 §2). All
  // Clinical Math & Conversions (Group E). views/group-v158.js, lib/echo-v158.js
  // (RV158). Formulas/partitions cross-verified vs ASE/EACVI (Lang 2015) + the
  // cited primary papers (spec-v97).
  { id: 'lv-mass-index',      name: 'LV Mass Index & Geometry (Devereux)',              group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'la-volume-index',    name: 'Left Atrial Volume Index (LAVI)',                  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'teichholz-lvef',     name: 'Teichholz LVEF & Fractional Shortening',           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rvsp-pasp',          name: 'RV Systolic Pressure / PASP (TR jet)',             group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mitral-e-e-prime',   name: 'E/e′ (LV Filling-Pressure Estimate)',              group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v159 (second feature spec of the spec-v157 Subspecialty Depth program):
  // four neurology / spine disability classification scales used in MS,
  // spinal-cord-injury, and cervical-myelopathy clinics - none was in the
  // catalog. Each is a deterministic input -> grade/step mapping (spec-v100 §2
  // classification clarification). All Clinical Scoring & Risk (Group G).
  // views/group-v159.js, lib/neuro-disability-v159.js (RV159).
  { id: 'edss',               name: 'EDSS (Expanded Disability Status Scale, MS)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'asia-impairment',    name: 'ASIA Impairment Scale (spinal-cord injury)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mjoa',               name: 'mJOA (cervical myelopathy)',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nurick',             name: 'Nurick Grade (cervical spondylotic myelopathy)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v160 (third feature spec of the spec-v157 Subspecialty Depth program):
  // four rheumatology activity / classification instruments - the routine US RA
  // PRO (RAPID3), the PsA activity index (DAPSA), and the two SLE classification
  // criteria (SLICC 2012 and 2019 EULAR/ACR). rapid3/dapsa are bounded weighted
  // sums; slicc-sle / sle-2019-eular-acr are deterministic classification rules
  // (spec-v100 §2). All Clinical Scoring & Risk (Group G). views/group-v160.js,
  // lib/rheum-v160.js (RV160). Weights cross-verified (spec-v97).
  { id: 'rapid3',             name: 'RAPID3 (RA patient-reported activity)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dapsa',              name: 'DAPSA (Psoriatic Arthritis Disease Activity)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'slicc-sle',          name: 'SLICC 2012 SLE Classification Criteria',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sle-2019-eular-acr', name: '2019 EULAR/ACR SLE Classification Criteria',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v161 (fourth and CLOSING feature spec of the spec-v157 Subspecialty
  // Depth program): four endocrine / metabolic / nutrition-support arithmetic
  // computes that fill the absent screening math. arr / calcium-phosphate-product
  // / free-thyroxine-index are Clinical Math & Conversions (Group E);
  // nitrogen-balance is Medication & Infusion (Group F, nutrition-support
  // context). views/group-v161.js, lib/endo-metab-v161.js (RV161).
  // calcium-phosphate-product cites KDIGO -> documentation-only staleness row.
  { id: 'arr',                    name: 'Aldosterone-Renin Ratio (ARR, primary-aldosteronism screen)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'calcium-phosphate-product', name: 'Calcium-Phosphate Product (CKD-MBD)',          group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'free-thyroxine-index',   name: 'Free Thyroxine Index (FTI / T7)',                  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nitrogen-balance',       name: 'Nitrogen Balance (nutrition support)',             group: 'F', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v163 (first feature spec of the spec-v162 Cross-Discipline Completion
  // program): three evidence-based-medicine bedside-math computes that fill a
  // confirmed gap - the catalog cites sensitivity / likelihood-ratios but had no
  // tool to compute post-test probability, predictive values, or NNT. Each is
  // closed-form arithmetic over the entered values (spec-v100 §2). All Clinical
  // Math & Conversions (Group E). views/group-v163.js, lib/ebm-v163.js (RV163).
  // Textbook-standard formulas cross-verified to >= 2 sources (spec-v97).
  { id: 'fagan-post-test',    name: 'Fagan Post-Test Probability (likelihood ratio)',    group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'diagnostic-2x2',     name: 'Diagnostic Test 2×2 (sens / spec / PV / LR)',       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nnt-arr',            name: 'Number Needed to Treat / Absolute Risk Reduction (NNT, ARR)',  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v164 (second feature spec of the spec-v162 program): three
  // ophthalmology computes filling a zero-tile gap. iol-power (SRK II) and
  // ocular-perfusion-pressure are arithmetic; visual-acuity-converter is a
  // notation conversion. All Clinical Math & Conversions (Group E).
  // views/group-v164.js, lib/ophtho-v164.js (RV164). Cross-verified (spec-v97);
  // SRK II base formula + axial-length band confirmed, refraction correction
  // ships the documented single 1.25 factor with a caveat.
  { id: 'iol-power',                name: 'IOL Power (SRK II)',                            group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'visual-acuity-converter',  name: 'Visual Acuity Converter (Snellen / logMAR / decimal)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ocular-perfusion-pressure', name: 'Ocular Perfusion Pressure (OPP)',              group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v165 (third feature spec of the spec-v162 program): four diagnostic-
  // radiology classification / quantification instruments filling a zero
  // structured-reporting gap. acr-tirads / bosniak are deterministic
  // input->class mappings (Group G, spec-v100 §2); adrenal-ct-washout /
  // ct-effective-dose are guarded arithmetic (Group E). views/group-v165.js,
  // lib/radiology-v165.js (RV165). Point tables cross-verified to >= 2 sources
  // (spec-v97); acr-tirads (ACR) and ct-effective-dose (AAPM/ICRP) cite issuers
  // -> documentation-only citation-staleness rows.
  { id: 'acr-tirads',         name: 'ACR TI-RADS (Thyroid Nodule)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eu-tirads',              name: 'EU-TIRADS (Thyroid Nodule, European Thyroid Association)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'adrenal-ct-washout', name: 'Adrenal CT Washout (adenoma vs non-adenoma)',       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bosniak',            name: 'Bosniak Classification (renal cyst, 2019)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ct-effective-dose',  name: 'CT Effective Dose (DLP × k)',                       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v166 (fourth feature spec of the spec-v162 program): generic
  // pharmacokinetics + the antipsychotic chlorpromazine-equivalent converter -
  // filling the generic-PK and psych-equivalence gaps beside the live drug-
  // specific PK and the opioid/benzo/steroid converters. Both Medication &
  // Infusion (Group F). views/group-v166.js, lib/pk-v166.js (RV166).
  // chlorpromazine-equivalents ships the Woods 2003 anchor table (7 agents,
  // >= 2-source-confirmed; method named). lithium-maintenance DEFERRED: the
  // Cooper 1973 band table is single-sourced (primary paywalled, secondary
  // image-only) and the published equation does not cleanly reproduce it ->
  // fails the spec-v97 >= 2-source rule (parked with crib-ii / gail-bcrat).
  { id: 'pk-suite',                 name: 'Pharmacokinetics Suite (loading / maintenance / half-life)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pk-steady-state-predict', name: 'Predicted Peak, Trough and Level (One Compartment)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dose-history-level', name: 'Drug Level From an Actual Dose History (Superposition)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'two-compartment-params', name: 'Two-Compartment Parameters From a Biexponential Fit', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'emax-hill-effect', name: 'Sigmoid Emax (Hill) Effect and Its Inverse', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'auc-trapezoid', name: 'AUC From Measured Levels (Trapezoidal Rule)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tmic-beta-lactam', name: 'Time Above MIC for a Dosing Regimen', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sawchuk-zaske-dosing', name: 'New Dose and Interval From Two Levels (Sawchuk-Zaske)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kinetic-egfr', name: 'Kinetic eGFR When Creatinine Is Changing (Chen)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'crrt-drug-clearance', name: 'Drug Clearance by CRRT (Flow and Sieving Coefficient)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fosphenytoin-load-rate', name: 'Fosphenytoin and Phenytoin Loading Against the Label', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'caffeine-citrate-dose', name: 'Caffeine Citrate for Apnea of Prematurity', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lithium-level-check', name: 'Lithium Level Against the Label', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'digoxin-label-dose', name: 'Digoxin Loading and Maintenance (Label Method)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'arc-risk-scores', name: 'Augmented Renal Clearance Risk (ARC and ARCTIC Scores)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'phenytoin-mm-dose', name: 'Phenytoin Dose From Two Steady-State Levels (Michaelis-Menten)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'busulfan-auc-dose', name: 'IV Busulfan AUC and Dose Adjustment (Label Method)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aminoglycoside-label-renal', name: 'Gentamicin, Tobramycin, Amikacin: Label Dosing by Creatinine', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'theophylline-label-dose', name: 'Theophylline and Aminophylline: IV Start and Level Adjustment', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'doac-dose-check', name: 'DOAC Dose Check by Indication (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lmwh-fondaparinux-dose-check', name: 'Dalteparin and Fondaparinux Dose by Weight (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iv-antithrombotic-renal-check', name: 'Bivalirudin, Eptifibatide, Tirofiban, Argatroban Rate (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'antiviral-renal-dose', name: 'Antiviral Dose by Renal Table (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nrti-renal-dose', name: 'Tenofovir, Truvada, Entecavir, Lamivudine by Renal Table (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gabapentinoid-renal-dose', name: 'Gabapentin and Pregabalin by Renal Table (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cns-renal-dose-check', name: 'Renal Limits for Eight CNS Drugs (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'diabetes-drug-egfr-check', name: 'Metformin, SGLT2 and DPP-4 Rules by eGFR (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dofetilide-dose-algorithm', name: 'Dofetilide Starting Dose and QT Steps (Tikosyn Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cardiac-renal-dose-check', name: 'Sotalol, Atenolol, Lisinopril, Entresto, Rosuvastatin by Renal Row (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mra-potassium-dose-check', name: 'Spironolactone and Eplerenone by Potassium (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gout-drug-renal-dose', name: 'Allopurinol and Colchicine by Renal Row (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bisphosphonate-renal-check', name: 'Zoledronic Acid and Bisphosphonates by Renal Row (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tranexamic-acid-renal-dose', name: 'Tranexamic Acid by Serum Creatinine (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ketorolac-limit-check', name: 'Ketorolac Dose and 5-Day Limit (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gi-drug-dose-check', name: 'Famotidine and Metoclopramide Adjustments (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hepatic-label-dose', name: 'Hepatic Dose by Child-Pugh Class (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'glp1-titration-check', name: 'GLP-1 Dose Escalation Check (FDA Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'anticoag-switch-clock', name: 'Anticoagulant Switch: When to Start the Next Drug (FDA Labels)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'doac-periprocedural-timing', name: 'DOAC Hold Before a Procedure (Labels and PAUSE)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fentanyl-patch-initial-dose', name: 'Fentanyl Patch Starting Dose From a Prior Opioid (FDA Label)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'methadone-label-conversion', name: 'Methadone Starting Dose From Another Opioid (FDA Label)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'er-opioid-label-start', name: 'Hysingla ER, Butrans and Belbuca Starting Dose (FDA Labels)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'buprenorphine-oud-product-switch', name: 'Buprenorphine Product Switch for Opioid Use Disorder (FDA Labels)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'basal-insulin-switch', name: 'Basal Insulin Switch Starting Dose (FDA Labels)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'taper-calendar', name: 'Taper Schedule Calendar', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'esa-conversion', name: 'Epoetin to Aranesp or Mircera Starting Dose (FDA Labels)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iv-iron-course', name: 'IV Iron Course by Product (FDA Labels)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lamotrigine-titration-calendar', name: 'Lamotrigine Titration Calendar (FDA Label)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'label-titration-calendar', name: 'Step-Up Titration Calendar (Label Schedules or Your Own Steps)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aed-formulation-switch', name: 'Antiepileptic Formulation and Route Switch (FDA Labels)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'transplant-formulation-switch', name: 'Tacrolimus, Cyclosporine and Mycophenolate Product Switch (FDA Labels)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'label-formulation-switch', name: 'Formulation Switches Stated on the Label: Cardiac and Other (FDA Labels)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'levothyroxine-start-dose', name: 'Levothyroxine Starting Dose and Titration Step (FDA Label)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lai-antipsychotic-start', name: 'Long-Acting Injectable Antipsychotic Starting Dose (FDA Labels)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vitamin-iu-converter', name: 'Vitamin IU Converter: A, D, E, Folate and Niacin (FDA Factors)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ppi-omeprazole-equivalent', name: 'Proton-Pump Inhibitor Dose in Omeprazole Equivalents (Kirchheiner 2009)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'antidepressant-fluoxetine-equivalent', name: 'Antidepressant Dose in Fluoxetine Equivalents (Hayasaka 2015)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'statin-ldl-reduction', name: 'Statin Dose and Mean LDL-C Change (FDA Label Trial Table)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'levodopa-equivalent-dose', name: 'Levodopa Equivalent Daily Dose (Jost 2023)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hf-gdmt-target-percent', name: 'Percent of Guideline Target Dose in Heart Failure (2022 AHA/ACC/HFSA)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'or-rr-to-nnt', name: 'NNT From an Odds Ratio or Relative Risk and a Baseline Risk', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'two-by-two-effect', name: 'Risk Ratio, Odds Ratio and Risk Difference With Intervals', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'disproportionality-2x2', name: 'Disproportionality From a 2×2 of Report Counts (ROR, PRR, IC)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'icer-dominance', name: 'Incremental Cost-Effectiveness Ratio and Dominance', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'liverpool-adr-causality', name: 'Liverpool ADR Causality Assessment (Gallagher 2011)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'who-umc-causality', name: 'WHO-UMC Causality Category', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gerontonet-adr-risk', name: 'GerontoNet ADR Risk Score', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hartwig-adr-severity', name: 'ADR Severity Level (Hartwig and Siegel)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'schumock-thornton-preventability', name: 'ADR Preventability (Modified Schumock and Thornton)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dips-interaction', name: 'Drug Interaction Probability Scale (DIPS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mai-score', name: 'Medication Appropriateness Index (Summated)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sedative-load', name: 'Sedative Load (Linjakumpu Model)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ncc-merp-index', name: 'Medication Error Category A to I (NCC MERP Index)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'fda-adverse-event-report-clock', name: 'FDA Postmarketing Adverse Event Report Deadlines (21 CFR 314.80, 600.80, 310.305)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'riosord', name: 'RIOSORD Opioid Overdose Risk Index (Veterans and Commercial Versions)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'relative-infant-dose', name: 'Relative Infant Dose Through Breast Milk (FDA Draft Guidance)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'badri-adr-risk', name: 'BADRI Adverse Drug Reaction Risk in Hospitalized Older Adults', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'stoppfall-check', name: 'STOPPFall Fall-Risk-Increasing Drug Classes (Seppala 2021)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'peds-heparin-nomogram', name: 'Pediatric Heparin Protocol (CHEST 2012)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'peds-warfarin-nomogram', name: 'Pediatric Warfarin Protocol (CHEST 2012)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'warfarin-inr-out-of-range', name: 'Out-of-Range INR on Warfarin (CHEST 2012 Recommendations)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ninja-nephrotoxin-exposure', name: 'Nephrotoxic Medication Exposure in Hospitalized Children (NINJA)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'at-harm10', name: 'AT-HARM10: Was This Admission Medication-Related? (Kempen 2019)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ade-cost-avoidance', name: 'Pharmacist Intervention Cost Avoidance (Nesbit Method)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'anticholinergic-list-score', name: 'Drug-List Anticholinergic Score (German and CRIDECO Lists)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ind-safety-report-clock', name: 'IND Safety Report Deadlines (21 CFR 312.32)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'emergency-ind-clock', name: 'Emergency Expanded Access Follow-Up Deadlines (21 CFR 312.310, 56.104)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'ind-annual-report-due', name: 'IND Effective Date, Annual Report and New-Investigator Notice (21 CFR 312)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'trial-record-retention', name: 'Investigational Drug Record Retention Date (21 CFR 312.57, 312.62)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'occupational-dose-limit-check', name: 'Occupational Radiation Dose Against the Annual Limits (10 CFR 20.1201)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'sealed-source-leak-test', name: 'Sealed Source Leak Test Result and Next Due Date (10 CFR 35.67)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'nrc-medical-event-screen', name: 'Reportable Medical Event Screen (10 CFR 35.3045)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'rad-package-label-category', name: 'Radioactive Package Label Category and Transport Index (49 CFR 172.403)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'rad-package-receipt-check', name: 'Receiving a Radioactive Package (10 CFR 20.1906)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'ids-accountability-reconcile', name: 'Study Drug Accountability and Pill-Count Compliance (21 CFR 312.62)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'radioactive-decay', name: 'Radioactive Decay, Precalibration and Activity Units (Label Half-Lives)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'radiopharm-dispense-volume', name: 'Radiopharmaceutical Volume to Draw for a Prescribed Activity (10 CFR 35.63)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'patient-release-rg839', name: 'Patient Release After a Radiopharmaceutical (10 CFR 35.75, NRC Regulatory Guide 8.39)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nuc-med-breastfeeding-interruption', name: 'Breastfeeding Interruption After a Radiopharmaceutical (NRC Regulatory Guide 8.39)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pediatric-administered-activity', name: 'Pediatric Radiopharmaceutical Administered Activity (North American Guidelines 2024)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'generator-breakthrough-check', name: 'Generator Breakthrough Check: Mo-99, Sr-82 and Sr-85 (10 CFR 35.204)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'radiation-distance-shielding', name: 'Dose Rate at a Distance and Behind Lead (Inverse Square, Label Attenuation Tables)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'rasburicase-dose', name: 'Rasburicase Dose and Vials (Elitek Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dexrazoxane-ratio-dose', name: 'Dexrazoxane Dose From the Doxorubicin Dose (Label Ratio)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'capecitabine-tablet-dose', name: 'Capecitabine Dose in Whole Tablets (Xeloda Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mesna-ifosfamide-schedule', name: 'Mesna Doses and Times From the Ifosfamide Dose (MESNEX Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'glucarpidase-dose', name: 'Glucarpidase Dose and Leucovorin Spacing (Voraxaze Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'it-methotrexate-age-dose', name: 'Intrathecal Methotrexate Dose by Age (Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hdmtx-leucovorin-rescue', name: 'Leucovorin Rescue After High-Dose Methotrexate (Label Table)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gcsf-timing-check', name: 'Filgrastim and Pegfilgrastim Timing Against Chemotherapy (Labels)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cumulative-dose-limit', name: 'Lifetime Cumulative Dose Against the Label (Anthracyclines, Mitoxantrone, Bleomycin)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'esa-chemo-dose-adjust', name: 'Epoetin and Darbepoetin in Chemotherapy Anemia (Label Rules)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chatelut-carboplatin', name: 'Carboplatin Clearance and Dose (Chatelut Formula)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'desensitization-12-step', name: 'Three-Bag, 12-Step Desensitization Arithmetic', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chemo-organ-label-dose', name: 'Chemotherapy Dose Modification for Hepatic or Renal Impairment (FDA Labels)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'relative-dose-intensity', name: 'Relative Dose Intensity (Chemotherapy)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chemo-dose-verify', name: 'Chemotherapy Dose Re-Derivation and Variance', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ugt1a1-irinotecan-label', name: 'UGT1A1 Genotype and the Irinotecan Label', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tpmt-nudt15-thiopurine-dose', name: 'TPMT and NUDT15 to Thiopurine Starting Dose (CPIC)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dpyd-fluoropyrimidine-dose', name: 'DPYD Activity Score to Fluoropyrimidine Recommendation (CPIC)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nac-oral-regimen', name: 'Oral Acetylcysteine 72-Hour Regimen (Label Table)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fomepizole-schedule', name: 'Fomepizole Doses, With and Without Hemodialysis (Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dantrolene-mh-vials', name: 'Dantrolene for Malignant Hyperthermia: Dose and Vials (Labels)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'flumazenil-ladder', name: 'Flumazenil Dose Series and Cumulative Caps (Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'neostigmine-reversal-dose', name: 'Neostigmine Reversal Dose (Bloxiverz Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'deferoxamine-acute-iron', name: 'Deferoxamine for Acute Iron Poisoning: Rate and 24-Hour Total (Label)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'us-antivenom-dose', name: 'CroFab, Anavip and Anascorp: Vials, Volumes and the Maintenance Clock', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'thrombolytic-dose', name: 'Alteplase and Tenecteplase Dose by Weight and Indication (Labels)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pralidoxime-dose', name: 'Pralidoxime and DuoDote by Weight (Labels)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rsi-dose-sheet', name: 'Intubation Drug Doses From the Labels', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'botulism-antitoxin-dose', name: 'Botulism Antitoxin (BAT) and BabyBIG Dose and Rate (Labels)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'passive-immunization-dose', name: 'Hepatitis B, Varicella and Tetanus Immune Globulin Doses (Labels)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'au-rate-saar', name: 'Antimicrobial Days per 1,000 Days Present, per 100 Admissions, and SAAR (NHSN)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'cdi-labid-category', name: 'C. difficile LabID Event: Onset Category, Incident or Recurrent, and Rate (NHSN)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'nhsn-sir', name: 'Standardized Infection Ratio (NHSN, Observed Over Predicted)', group: 'J', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'daly', name: 'DALYs From Deaths and Prevalent Cases (YLL + YLD)', group: 'J', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'hand-hygiene-compliance', name: 'Hand Hygiene Compliance Rate (WHO Observed Opportunities)', group: 'J', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'device-utilization-ratio', name: 'Device Utilization Ratio (NHSN, Device Days Over Patient Days)', group: 'J', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'device-infection-rate', name: 'CLABSI, CAUTI or VAE Rate per 1,000 Device Days (NHSN)', group: 'J', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'outbreak-attack-rates', name: 'Outbreak Attack Rates: By Exposure, Overall and Secondary', group: 'J', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'incidence-prevalence', name: 'Incidence Rate, Incidence Proportion and Prevalence', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'mortality-measures', name: 'Mortality Rates: Crude, Cause-Specific, Infant, Maternal and Case Fatality', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'ypll', name: 'Years of Potential Life Lost (YPLL) and YPLL Rate', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'attributable-proportion', name: 'Attributable Proportion Among the Exposed (Attributable Risk Percent)', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'vaccine-effectiveness', name: 'Vaccine Effectiveness or Efficacy From Attack Rates', group: 'J', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'smr', name: 'Standardized Mortality Ratio (SMR): Observed Over Expected', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'direct-age-standardization', name: 'Age-Adjusted Rate by Direct Standardization (2000 U.S. Standard)', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'sample-size-proportion', name: 'Sample Size to Estimate a Proportion (WHO Lwanga-Lemeshow)', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'sample-size-two-groups', name: 'Sample Size to Compare Two Proportions (WHO Lwanga-Lemeshow)', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'herd-immunity-threshold', name: 'Herd Immunity Threshold From R0, and the Vaccination Coverage It Needs', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'hcp-exposure-clock', name: 'Healthcare Worker Exposed to Measles, Mumps, Rubella, Varicella or Pertussis: Exclusion Dates (CDC)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hcp-illness-return-date', name: 'Healthcare Worker With an Infection: When Work Exclusion Ends (CDC)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ddd-rate', name: 'Defined Daily Doses per 100 Bed-Days and per 1,000 Patient-Days', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'surgical-prophylaxis-redose', name: 'Surgical Antibiotic Prophylaxis Dose and Redose Clock', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'med-admin-window', name: 'Was This Dose Given Inside the CMS Administration Window?', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'adjusted-patient-days', name: 'Adjusted Patient Days and Pharmacy Cost or Hours per Adjusted Day', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'chelation-dose', name: 'Succimer, Edetate Calcium Disodium and Dimercaprol Doses (Labels)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'antimicrobial-day-counter', name: 'Count Antimicrobial Days and Days Present From Rows (NHSN)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'antibiogram-builder', name: 'Cumulative Antibiogram From an Isolate List (AHRQ Specification)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'dea-registration-renewal', name: 'DEA Registration Expiration and Renewal Window', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'dea-number-check', name: 'DEA Number Format and Check Digit', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'cs-biennial-inventory', name: 'Controlled-Substance Inventory Due Date and Count Method', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'dea-222-validity', name: 'DEA Form 222 and CSOS Order Validity (60 Days)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'cs-theft-loss-clock', name: 'Controlled-Substance Theft or Loss Report Clock (DEA Form 106)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'cs-five-percent-rule', name: 'Five Percent Rule: Controlled-Substance Distribution by a Dispenser', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'c5-otc-sale-limit', name: 'Nonprescription Controlled-Substance Sale Limit (48 Hours)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'otp-take-home-limit', name: 'Methadone Take-Home Supply Limit (Opioid Treatment Program)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'mat-injection-admin-deadline', name: 'Pharmacy-Delivered Injectable Buprenorphine: Administer-By Date', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'cs-disposal-clock', name: 'Controlled-Substance Disposal Deadlines (Reverse Distributor, Long-Term Care)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'cmea-sales-limit', name: 'Pseudoephedrine and Ephedrine Sales Limit (Base Grams)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'cs-record-retention', name: 'Federal Pharmacy Record Retention Date', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'cs-rx-transfer-check', name: 'May This Controlled-Substance Prescription Be Transferred?', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'c2-rx-form-check', name: 'Schedule II Prescription: Paper, Electronic, Fax or Oral?', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'otp-admission-clock', name: 'Opioid Treatment Program Admission and Interim Treatment Clocks', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'oud-telemedicine-rx-window', name: 'Telemedicine Prescribing Window for Controlled Substances', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'dscsa-dispenser-clocks', name: 'DSCSA Dispenser Deadlines (24 Hours, 2 Business Days, 6 Years)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'dscsa-suspect-sample-size', name: 'DSCSA Suspect Lot: How Many Packages to Verify', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'dscsa-small-dispenser-check', name: 'DSCSA Small-Dispenser Exemption Check (Until November 27, 2027)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'unit-dose-repack-expiry', name: 'Unit-Dose Repackaging Expiration Date (FDA Policy, Commercial Repackagers)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'hw-generator-category', name: 'Hazardous Waste Generator Category for a Pharmacy (40 CFR 262.13)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'ndc-gtin-convert', name: 'NDC to GTIN and GTIN Check Digit', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'gs1-drug-barcode-parser', name: 'Drug Package Barcode Reader (GS1 DataMatrix)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'pppa-special-packaging-check', name: 'Does This Package Need Child-Resistant Packaging? (16 CFR 1700.14)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'rx-pricing-math', name: 'Markup, Margin and Cash Price (Pharmacy Pricing Math)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'inventory-turns', name: 'Inventory Turnover, Days on Hand and Reorder Point', group: 'Q', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'med-pass-error-rate', name: 'Medication Administration Error Rate (Nursing Facility, 5% Line)', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'psychotropic-prn-clock', name: 'PRN Psychotropic Order 14-Day Limit (Nursing Facility)', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'gdr-attempt-check', name: 'GDR Attempts in the First Year on a Psychotropic (Nursing Facility)', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'partd-daily-cost-share', name: 'Part D Cost Sharing for a Short Fill (Daily Cost-Sharing Rate)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'partb-supply-dispensing-fee', name: 'Medicare Part B Supplying and Dispensing Fees (42 CFR 414.1001)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'dmepos-refill-window', name: 'DMEPOS Refill Contact and Delivery Window (Medicare)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'ltc-short-cycle-check', name: 'Long-Term Care 14-Day Dispensing Check (Part D Short Cycle)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'partd-prompt-pay-clock', name: 'Part D Prompt Payment Due Date and Interest (Pharmacy Claims)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'partd-insulin-cost-cap', name: 'Part D Insulin Cost-Sharing Cap (Lesser of $35 or 25%)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'cost-of-dispensing', name: 'Cost of Dispensing per Prescription and Break-Even Volume', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'medicaid-ful-check', name: 'Medicaid Federal Upper Limit (FUL) Check', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'medicaid-drug-payment-check', name: 'Medicaid Fee-for-Service Drug Payment (Lowest-Of)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'partd-transition-fill', name: 'Part D Transition Supply: Is One Owed, and How Much?', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'pharmacy-effective-rate', name: 'Effective Rate and Net Margin Reconciliation (AWP Discount Guarantee)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'mtm-eligibility-check', name: 'Part D MTM Targeting Criteria Check (Diseases, Drugs and Cost Threshold)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'ccm-time-units', name: 'Chronic Care Management Codes from Minutes (99490, 99491, 99487)', group: 'B', audiences: ['billers', 'clinicians', 'coders'], clinical: false },
  { id: 'vaccine-interval-validity', name: 'Is This Vaccine Dose Valid? Minimum Interval and Grace Period (CDC)', group: 'J', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'partd-dmp-criteria-check', name: 'Part D Drug Management Program Criteria Check (OMS)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'partd-opioid-safety-edit', name: 'Part D Opioid Safety Edits: Which One Fires? (90 MME, 7-Day, 200 MME)', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'partd-dmp-notice-clock', name: 'Part D Drug Management Program Notice and Limitation Dates', group: 'Q', audiences: ['clinicians', 'educators', 'billers'], clinical: false },
  { id: 'ltc-mrr-tracker', name: 'Monthly Medication Regimen Review Tracker (Nursing Facility)', group: 'H', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'quantity-to-dispense', name: 'Quantity to Dispense for a Days Supply', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: false },
  { id: 'topical-quantity-ftu', name: 'Topical Quantity by Fingertip Units (Adults)', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'oral-suspension-course', name: 'Oral Suspension: Bottles for a Course and Discard Date', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: false },
  { id: 'contraceptive-missed-pill', name: 'Late or Missed Birth Control Pill (CDC 2024)', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'contraception-start-backup', name: 'Starting a Contraceptive: Days of Back-Up (CDC 2024)', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'depot-injection-window', name: 'Depot Injection: Next Due Date and Window', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'emergency-contraception-window', name: 'Emergency Contraception: Hours Left on the Label', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'epinephrine-device-weight-band', name: 'Epinephrine Auto-Injector or Nasal Spray: Label Strength by Weight', group: 'I', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'nrt-step-schedule', name: 'Nicotine Replacement: Label Strength and Step-Down Calendar', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'out-of-fridge-discard-date', name: 'Out of the Refrigerator or In Use: Discard Date', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: false },
  { id: 'otc-child-label-dose', name: 'Children\'s OTC Dose From the Drug Facts Chart', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'otc-daily-max-check', name: 'OTC 24-Hour Total Against the Label Maximum', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'missed-dose-label-rule', name: 'Missed Dose: What the Label Says', group: 'Q', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'lai-antipsychotic-missed-dose', name: 'Long-Acting Injectable Antipsychotic: Missed-Dose Rule (FDA Labels)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'glucose-supply-quantity-check', name: 'Medicare Glucose Test Strip and Lancet Quantity Check (LCD L33822)', group: 'Q', audiences: ['clinicians', 'billers', 'educators'], clinical: false },
  { id: 'supd-measure', name: 'Statin Use in Persons with Diabetes (SUPD, Star Method)', group: 'Q', audiences: ['clinicians', 'billers', 'educators'], clinical: false },
  { id: 'partd-concurrent-use-measures', name: 'Concurrent-Use Safety Measures (COB, Poly-ACH, Poly-CNS)', group: 'Q', audiences: ['clinicians', 'billers', 'educators'], clinical: false },
  { id: 'partd-opioid-measures', name: 'Opioid Display Measures (High Dosage, Multiple Providers, Initial Long Duration)', group: 'Q', audiences: ['clinicians', 'billers', 'educators'], clinical: false },
  { id: 'mtm-service-clock', name: 'MTM Review Due Dates and CMR Completion Rate', group: 'Q', audiences: ['clinicians', 'billers', 'educators'], clinical: false },
  { id: 'siponimod-cyp2c9-dose', name: 'Siponimod (Mayzent) Maintenance Dose by CYP2C9 Genotype (FDA Label)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eliglustat-cyp2d6-dose', name: 'Eliglustat (Cerdelga) Dose by CYP2D6 Status (FDA Label)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pgx-label-dose-limit', name: 'Poor-Metabolizer Dose Ceilings and Fractions in FDA Labels', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'opioid-cyp2d6-pediatric-check', name: 'Codeine and Tramadol: Age, Procedure and CYP2D6 Status (FDA Labels)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pgx-panel-review', name: 'Pharmacogenomic Panel Review (CPIC and FDA)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cpic-gene-drug', name: 'CPIC Recommendation and FDA Statement for a Drug and Genotype', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cyp2d6-phenoconversion', name: 'CYP2D6 Score Adjusted for an Inhibitor (CPIC Opioid Guideline)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ddi-strength-classify', name: 'Inhibitor, Inducer or Substrate Strength From an Interaction Study (FDA)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ddi-basic-screen', name: 'In Vitro CYP Inhibition Screen (ICH M12 Basic Methods)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ddi-static-aucr', name: 'Interaction Size From the Mechanistic Static Model (ICH M12)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ddi-cr-ir-predict', name: 'CYP3A4 Interaction Size From Contribution and Inhibition Ratios (Ohno)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'enzyme-recovery-time', name: 'CYP Recovery Time After Induction or Inactivation (ICH M12)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cyp-list-check', name: 'FDA\'s CYP Interaction Examples for a Medication List', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cyp2d6-activity-score', name: 'CYP2D6 Activity Score with Duplications (CPIC)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pgx-diplotype-phenotype', name: 'Diplotype to Phenotype (CPIC)', group: 'Q', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chlorpromazine-equivalents', name: 'Antipsychotic Chlorpromazine Equivalents',   group: 'F', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v167 (closing feature spec of the spec-v162 program): six single-
  // formula subspecialty computes, each filling a named one-tile gap
  // (ventilation, fetal Doppler, vascular, GI, audiology, IBD endoscopy).
  // rutgeerts is a deterministic input->grade mapping (Group G, spec-v100 §2);
  // the other five are guarded arithmetic (Group E). views/group-v167.js,
  // lib/oneformula-v167.js (RV167). Cross-verified to >= 2 sources (spec-v97);
  // toe-brachial-index (AHA) and pure-tone-average (ASHA/AAO-HNS) cite issuers
  // -> documentation-only citation-staleness rows.
  { id: 'mean-airway-pressure',  name: 'Mean Airway Pressure (Pₘₐw)',                     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cerebroplacental-ratio', name: 'Cerebroplacental Ratio (CPR)',                   group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'toe-brachial-index',    name: 'Toe-Brachial Index (TBI)',                        group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'stool-osmotic-gap',     name: 'Stool Osmotic Gap',                               group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pure-tone-average',     name: 'Pure Tone Average (PTA)',                         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gardner-robertson',      name: 'Gardner-Robertson Hearing Class',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rutgeerts',             name: 'Rutgeerts Score (post-op Crohn’s recurrence)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v98 (Wave 2 of spec-v85): four deterministic pediatric decision rules
  // and prognostic scores that fill confirmed gaps after a full sweep of Group N
  // (neonatal/procedural) and the pediatric scores in Group G. views/group-v24.js,
  // lib/peds-v98.js.
  { id: 'kawasaki-criteria',      name: 'Kawasaki Disease Diagnostic Criteria (classic + incomplete)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mis-c',                  name: 'MIS-C Surveillance Case Definition (2023)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kocher-criteria',        name: 'Kocher Criteria (septic arthritis vs transient synovitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pim3',                   name: 'PIM3 (Paediatric Index of Mortality 3)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'catch-head',             name: 'CATCH Rule (CT for childhood minor head injury)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v99 (Wave 2 of spec-v85, program-closing): five deterministic
  // infectious-disease, critical-care, and burns decision rules beside the acute
  // triage tools (curb-65, sirs, qsofa-sofa, apache2) and burn-fluid.
  // views/group-v25.js, lib/idcrit-v99.js.
  { id: 'duke-endocarditis',      name: 'Modified Duke Criteria for Infective Endocarditis (2023 Duke-ISCVID)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pitt-bacteremia',        name: 'Pitt Bacteremia Score',                            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'saps-ii',                name: 'SAPS II (Simplified Acute Physiology Score II)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lund-browder',           name: 'Lund-Browder Chart + Rule of Nines (%TBSA burn)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'refeeding-risk',         name: 'Refeeding Syndrome Risk (NICE CG32)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v101 (Wave 1 of the spec-v100 MDCalc Parity Completion program): five
  // deterministic AF stroke-risk and QT-prolongation instruments beside the
  // existing combined chads view and the qtc-suite corrected-interval tile.
  // views/group-v26.js, lib/cardio-v101.js.
  { id: 'chads2',                 name: 'CHADS2 Score (AF stroke risk)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cha2ds2-va',             name: 'CHA2DS2-VA (2024 ESC, sex-removed AF stroke risk)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chads-65',               name: 'CHADS-65 Canadian AF Anticoagulation Pathway (CCS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'atria-stroke',           name: 'ATRIA Stroke Risk Score',                          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tisdale-qtc',            name: 'Tisdale Risk Score for QT Prolongation',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v102 (Wave 1 of spec-v100): heart-failure prognosis, HFpEF likelihood,
  // and cardiogenic-shock mortality. (gwtg-hf is DEFERRED -- see docs/spec-v102.md;
  // its per-band point table could not be verified from a primary source.)
  // views/group-v27.js, lib/cardio-v102.js.
  { id: 'maggic',                 name: 'MAGGIC Heart Failure Risk Score (1- & 3-year mortality)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'h2fpef',                 name: 'H2FPEF Score (HFpEF probability)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hfa-peff',               name: 'HFA-PEFF Diagnostic Score (ESC HFpEF algorithm)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cardshock-score',        name: 'CardShock Risk Score (cardiogenic shock mortality)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v103 (Wave 1 of spec-v100): cardiovascular-risk & atherogenic-lipid
  // engines that complement (never replace) the existing ascvd / prevent tiles.
  // SCORE2 / SCORE2-OP (European, region-calibrated), MESA CHD with coronary
  // calcium, Framingham general CVD + vascular age, and Reynolds in Group G; the
  // non-HDL / remnant fractions in Group E. views/group-v28.js, lib/cvrisk-v103.js.
  { id: 'score2',                 name: 'SCORE2 (ESC 2021, 10-year CVD risk, age 40-69)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'score2-op',              name: 'SCORE2-OP (ESC 2021, 10-year CVD risk, age >= 70)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1988: the type 2 diabetes model, built from the authors' calculator spreadsheet.
  { id: 'score2-diabetes',        name: 'SCORE2-Diabetes (ESC 2023, 10-year CVD risk in type 2 diabetes)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mesa-chd',               name: 'MESA 10-Year CHD Risk (with coronary-artery calcium)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v2000: the Hisayama Study score the 2022 Japan Atherosclerosis Society guideline uses (Honda 2022, open access).
  { id: 'hisayama-ascvd', name: 'Hisayama ASCVD Score (Japan, 10-year risk)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v2001: WHO's 2019 laboratory-based model, checked against the authors' Stata output and every cell of WHO's 21 printed charts.
  { id: 'who-cvd-risk', name: 'WHO Cardiovascular Disease Risk (2019 charts, 21 regions)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v2002: the same WHO model with BMI in place of cholesterol and diabetes; reproduces all 21 printed non-laboratory charts.
  { id: 'who-cvd-risk-nonlab', name: 'WHO Cardiovascular Disease Risk, Non-Laboratory (BMI, 21 regions)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v2003: race-stratified 10-year CVD risk for women veterans (Jeon-Slaughter 2021), with major depression as a factor.
  { id: 'va-women-cvd', name: 'VA Women Cardiovascular Disease Risk Score (Veterans, 10-year)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v2004: the ESC's recurrent-event model for people who already have atherosclerotic disease.
  { id: 'smart2', name: 'SMART2 Recurrent Cardiovascular Risk (established ASCVD, 9 regions)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v2005: Globorisk recalibrated to 182 countries; the country data loads only when the tool opens.
  { id: 'globorisk', name: 'Globorisk National CVD Risk (182 countries, laboratory-based)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'framingham-cvd',         name: 'Framingham General CVD Risk + Vascular Age (2008)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'reynolds-risk',          name: 'Reynolds Risk Score (hsCRP + family history)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'non-hdl-remnant',        name: 'Non-HDL & Remnant Cholesterol',                    group: 'E', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  // spec-v271: Castelli Risk Index-I (TC/HDL) and Risk Index-II (LDL/HDL). lib/lipids-v271.js,
  // RV271. Verified absent (spec-v85 6.2); computes lab-derived ratios, no diagnosis or
  // treatment order (spec-v11 5.3). Higher ratios = more atherogenic; no single universal
  // cut-point (spec-v97).
  { id: 'castelli-index',         name: 'Castelli Risk Index I & II (TC/HDL, LDL/HDL)',      group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v274: albumin-to-globulin ratio (A/G). lib/proteins-v274.js, RV274. Verified absent
  // (spec-v85 6.2); a routine serum-protein ratio, no diagnosis or treatment order
  // (spec-v11 5.3). Globulin = total protein - albumin; a low/reversed ratio (< ~1) is a flag.
  { id: 'agr',                    name: 'Albumin-to-Globulin Ratio (A/G)',                  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v275: RDW-to-platelet ratio (RPR), a non-invasive liver-fibrosis marker.
  // lib/fibrosis-v275.js, RV275. Verified absent (spec-v85 6.2); a lab-derived ratio, no
  // diagnosis or treatment order (spec-v11 5.3). Higher = more fibrosis; source cutoff ~0.1.
  { id: 'rpr',                    name: 'RDW-to-Platelet Ratio (RPR, liver fibrosis)',     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v276: Buzby Nutritional Risk Index (NRI). lib/nutrition-v276.js, RV276. Verified
  // absent (spec-v85 6.2); a nutrition-risk index with source-quoted bands, no diagnosis or
  // treatment order (spec-v11 5.3). Lower = greater perioperative nutritional risk.
  { id: 'nri',                    name: 'Nutritional Risk Index (Buzby NRI)',              group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v277: measured (timed-urine) creatinine clearance, distinct from Cockcroft-Gault.
  // lib/renal-v277.js, RV277. Verified absent (spec-v85 6.2); a clearance value, no diagnosis
  // or treatment order (spec-v11 5.3). CrCl = (Ucr x Uvol) / (Scr x time).
  { id: 'measured-crcl',          name: 'Measured Creatinine Clearance (timed urine)',     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v104 (Wave 1 of spec-v100): ECG arrhythmia, aortic & syncope decision
  // rules beside the existing ecg-axis / lvh tiles. Brugada & Vereckei wide-
  // complex-tachycardia step algorithms, the ADD-RS aortic-dissection pretest
  // score, and the ROSE / EGSYS / OESIL ED syncope instruments.
  // views/group-v29.js, lib/cardio-v104.js.
  { id: 'brugada-vt',             name: 'Brugada Criteria (VT vs SVT, wide-complex tachycardia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vereckei-avr',           name: 'Vereckei aVR Algorithm (VT vs SVT)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'griffith-vt',            name: 'Griffith Algorithm (VT vs SVT, default-to-VT)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'add-rs',                 name: 'Aortic Dissection Detection Risk Score (ADD-RS)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rose-syncope',           name: 'ROSE Rule (syncope 1-month serious outcome)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'egsys',                  name: 'EGSYS Score (cardiac-syncope probability)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'oesil',                  name: 'OESIL Risk Score (syncope 12-month mortality)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v105 (closing spec of Wave 1 of spec-v100): peripheral-artery and
  // cardiac-surgery-risk instruments. The ankle-brachial index in Group E; the
  // Rutherford/Fontaine PAD-stage mapper, the SVS WIfI limb-threat classification,
  // and the EuroSCORE II cardiac-surgery mortality engine in Group G.
  // views/group-v30.js, lib/vascular-v105.js.
  { id: 'abi',                    name: 'Ankle-Brachial Index (ABI)',                      group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rutherford-fontaine',    name: 'Rutherford Category / Fontaine Stage (PAD)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wifi',                   name: 'SVS WIfI Limb-Threat Classification',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'euroscore2',             name: 'EuroSCORE II (cardiac-surgery mortality)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v106 (first spec of Wave 2 of spec-v100): six venous-thromboembolism
  // workup instruments. All in Group G. views/group-v31.js, lib/vte-v106.js.
  { id: 'peged',                  name: 'PEGeD (graduated D-dimer rule)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: '4peps',                  name: '4PEPS (4-level PE probability score)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bova-pe',                name: 'Bova Score (PE complications)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hestia',                 name: 'Hestia Criteria (outpatient PE)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'geneva-original',        name: 'Geneva Score (original)',                          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'constans-uedvt',         name: 'Constans Score (upper-extremity DVT)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v107 (second spec of Wave 2 of spec-v100): four ED decision-rule and
  // resuscitation-risk scores. All in Group G. views/group-v32.js,
  // lib/eddecision-v107.js.
  { id: 'hear',                   name: 'HEAR Score (HEART minus troponin)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'new-orleans-head',       name: 'New Orleans Head Trauma Criteria',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'go-far',                 name: 'GO-FAR Score (good-outcome survival after IHCA)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'macocha',                name: 'MACOCHA Score (ICU difficult intubation)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v108 (third spec of Wave 2 of spec-v100): six trauma severity scores
  // and decision rules. triss and niss home in Group E (probability / severity
  // computations); tash-score, rabt-score, gcs-pupils, nexus-chest-ct in Group G.
  // views/group-v33.js, lib/trauma-v108.js.
  { id: 'triss',                  name: 'TRISS (Trauma & Injury Severity Score)',            group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'niss',                   name: 'New Injury Severity Score (NISS)',                  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tash-score',             name: 'TASH Score (massive transfusion probability)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rabt-score',             name: 'RABT Score (massive transfusion 0-4 rule)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gcs-pupils',             name: 'Glasgow Coma Scale - Pupils (GCS-P)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nexus-chest-ct',         name: 'NEXUS Chest CT (blunt trauma)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v109 (fourth spec of Wave 2 of spec-v100): five trauma-classification /
  // soft-tissue-infection decision rules, all in Group G. denver-bcvi and
  // aast-organ-injury are Class B (docs/citation-staleness.md rows); the other
  // three are Class A. views/group-v34.js, lib/traumaclass-v109.js.
  { id: 'denver-bcvi',            name: 'Expanded Denver Criteria (BCVI screening)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aast-organ-injury',      name: 'AAST Organ Injury Scale (spleen/liver/kidney)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mangled-extremity',      name: 'Mangled Extremity Severity Score (MESS)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lrinec',                 name: 'LRINEC Score (necrotizing fasciitis)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'alt-70',                 name: 'ALT-70 Cellulitis Score',                          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v110 (fifth spec of Wave 2 of spec-v100): five toxicology dosing /
  // dialysis-decision tools. The four dosing tiles (digifab/nac/hiet/tca) home
  // in Group F (Medication & Infusion); lithium-extrip is a Group G decision
  // tree. The four dosing tiles render the spec-v100 §2 clause-5 second-check
  // caveat. digifab/nac/hiet/tca are Class A (fixed label/derivation formulas);
  // lithium-extrip is Class B (EXTRIP 2015, docs/citation-staleness.md row).
  // views/group-v35.js, lib/tox-v110.js.
  { id: 'digifab-dosing',         name: 'Digoxin Immune Fab (DigiFab) Dosing',              group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nac-dosing',             name: 'Acetaminophen NAC IV Dosing',                      group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hiet-dosing',            name: 'High-Dose Insulin Euglycemia (HIET) Dosing',       group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tca-bicarbonate',        name: 'TCA Toxicity: QRS Risk & Bicarbonate Target',      group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lithium-extrip',         name: 'Lithium Dialysis Decision (EXTRIP)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v111 (closing spec of Wave 2 of spec-v100): four environmental /
  // wilderness-medicine severity scores and classifications. All home in
  // Group I (EMS & Field), cross-linked from Clinical Scoring (Group G).
  // lake-louise-ams / snakebite-severity / cauchy-frostbite are Class A (fixed
  // scoring instruments); szpilman-drowning is Class B (revisable decision
  // tree, docs/citation-staleness.md row). views/group-v36.js, lib/enviro-v111.js.
  { id: 'lake-louise-ams',        name: 'Lake Louise Acute Mountain Sickness (AMS) Score',  group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'szpilman-drowning',      name: 'Szpilman Drowning Classification',                 group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'snakebite-severity',     name: 'Snakebite Severity Score (SSS)',                   group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'cauchy-frostbite',       name: 'Cauchy Frostbite Classification',                  group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },

  // spec-v112 (opens Wave 3 of spec-v100): five deterministic critical-care
  // decision rules. Four are Clinical Scoring & Risk (Group G); lactate-clearance
  // is a Group E clinical-math tile. All Class A (fixed point weights /
  // thresholds / arithmetic) -- no docs/citation-staleness.md row.
  // views/group-v37.js, lib/critcare-v112.js.
  { id: 'meds-score',             name: 'MEDS Score (ED Sepsis Mortality)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sic-score',              name: 'Sepsis-Induced Coagulopathy (SIC) Score',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cpis-vap',               name: 'Clinical Pulmonary Infection Score (CPIS)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lactate-clearance',      name: 'Lactate Clearance',                                group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mrc-sum-score',          name: 'MRC Sum Score (ICU-Acquired Weakness)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v113 (Wave 3 of spec-v100): three dynamic preload-responsiveness
  // indices, all Group E clinical-math tiles beside the static hemodynamic-suite.
  // All Class A (fixed ratio arithmetic with cited thresholds) -- no
  // docs/citation-staleness.md row. views/group-v38.js, lib/fluidresp-v113.js.
  { id: 'ivc-fluid-responsiveness', name: 'IVC Collapsibility / Distensibility Index',       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ppv-svv',                name: 'Pulse-Pressure / Stroke-Volume Variation',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'passive-leg-raise',      name: 'Passive Leg Raise Stroke-Volume Response',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v114 (Wave 3 of spec-v100): six pulmonary / sleep-medicine decision
  // rules -- acute COPD-exacerbation prognosis, bronchiectasis severity, and
  // sleep-disordered-breathing classification. All home in Clinical Scoring &
  // Risk (Group G). decaf/bap-65/bronchiectasis-bsi/faced/nosas are Class A
  // (fixed derivation-paper point weights, journal+author citations -- no
  // staleness row); ahi-odi-severity is Class B (revisable AASM scoring
  // criteria, docs/citation-staleness.md row). views/group-v39.js,
  // lib/pulm-v114.js.
  { id: 'decaf-score',            name: 'DECAF Score (acute COPD exacerbation)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rome-ecopd',             name: 'Rome Proposal (COPD Exacerbation Severity)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bap-65',                 name: 'BAP-65 Score (acute COPD exacerbation)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bronchiectasis-bsi',     name: 'Bronchiectasis Severity Index (BSI)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'faced-bronchiectasis',   name: 'FACED Score (bronchiectasis)',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nosas-score',            name: 'NoSAS Score (OSA screen)',                         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ahi-odi-severity',       name: 'AHI / ODI Severity Classifier',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v115 (Wave 3 of spec-v100, closes Wave 3): five pulmonary decision
  // rules -- the incidental (Mayo) and screen-detected (Brock/PanCan) nodule
  // malignancy models, the Fleischner 2017 follow-up matrix, the PAH REVEAL
  // Lite 2 risk score, and the pleural-infection RAPID score. All home in
  // Clinical Scoring & Risk (Group G). mayo-spn/brock-nodule/reveal-lite-2/
  // rapid-pleural are Class A (fixed coefficients / point weights,
  // journal+author citations -- no staleness row); fleischner-2017 is Class B
  // (revisable Fleischner Society 2017 guidance, docs/citation-staleness.md
  // row). views/group-v40.js, lib/pulmnod-v115.js.
  { id: 'mayo-spn',               name: 'Mayo Clinic SPN Malignancy Risk',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'brock-nodule',           name: 'Brock / PanCan Nodule Malignancy Risk',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fleischner-2017',        name: 'Fleischner 2017 Nodule Follow-up',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'reveal-lite-2',          name: 'REVEAL Lite 2 (PAH risk)',                         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rapid-pleural',          name: 'RAPID Score (pleural infection)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v117 (Wave 4 of spec-v100, opens Wave 4): six acute-stroke imaging-
  // prognosis and thrombolysis-risk instruments the stroke team computes at the
  // scanner -- the ASPECTS topographic NCCT score, the ABC/2 hematoma volume
  // (Group E -- the volume the ich-score consumes), and the DRAGON / HAT /
  // SEDAN / THRIVE post-tPA outcome and hemorrhage-risk scores. dragon-stroke,
  // hat-score, sedan-score, thrive-stroke, and ich-volume-abc2 are Class A
  // (fixed point weights / geometric formula, journal+author citations -- no
  // staleness row); aspects is Class B (an imaging-read convention applied
  // through evolving reperfusion guidelines, docs/citation-staleness.md row).
  // views/group-v117.js, lib/neuro-v117.js.
  { id: 'aspects',                name: 'ASPECTS (Alberta Stroke Program Early CT Score)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pc-aspects', name: 'pc-ASPECTS (Posterior Circulation Acute Stroke Prognosis Early CT Score)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ich-volume-abc2',        name: 'ICH Volume (ABC/2)',                               group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dragon-stroke',          name: 'DRAGON Score (post-tPA outcome)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hat-score',              name: 'HAT Score (hemorrhage after thrombolysis)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sedan-score',            name: 'SEDAN Score (post-tPA symptomatic ICH)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'thrive-stroke',          name: 'THRIVE Score (stroke outcome)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v118 (Wave 4 of spec-v100): five hemorrhagic-stroke / SAH / IVH /
  // unruptured-aneurysm instruments the neuro-ICU and neurosurgery teams grade
  // from the NCCT/CTA read -- the modified Fisher SAH-blood grade, the modified
  // Graeb IVH burden, the BAT hematoma-expansion score, and the PHASES / ELAPSS
  // aneurysm rupture- and growth-risk scores. All five are Class A (fixed
  // grading rules / point weights, journal+author citations -- no staleness
  // row). views/group-v118.js, lib/neuro-v118.js.
  { id: 'modified-fisher',        name: 'Modified Fisher Scale (SAH vasospasm risk)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'graeb-ivh',              name: 'Modified Graeb Score (IVH burden)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bat-score',              name: 'BAT Score (hematoma expansion)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'phases',                 name: 'PHASES Score (aneurysm rupture risk)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'elapss',                 name: 'ELAPSS Score (aneurysm growth risk)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v119 (Wave 4 of spec-v100): four prehospital large-vessel-occlusion
  // triage and cerebrovascular-diagnosis instruments the EMS crew and stroke
  // team run -- the C-STAT/CPSSS and FAST-ED field LVO-severity screens, the
  // Boston Criteria v2.0 cerebral-amyloid-angiopathy certainty, and the CVT
  // outcome risk score. cpsss, fast-ed, and cvt-risk are Class A (fixed point
  // weights, journal+author citations -- no staleness row); boston-caa is
  // Class B (a revisable consensus diagnostic definition, docs/citation-
  // staleness.md row). views/group-v119.js, lib/neuro-v119.js.
  { id: 'cpsss',                  name: 'C-STAT / CPSSS (prehospital LVO severity)',        group: 'G', audiences: ['clinicians', 'field', 'educators'], clinical: true },
  { id: 'fast-ed',                name: 'FAST-ED (field LVO triage)',                       group: 'G', audiences: ['clinicians', 'field', 'educators'], clinical: true },
  { id: 'boston-caa',             name: 'Boston Criteria v2.0 (cerebral amyloid angiopathy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cvt-risk',               name: 'CVT Outcome Risk Score',                           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v120 (Wave 4 of spec-v100): five epilepsy-prognosis, headache-
  // likelihood, and vertigo-localization instruments the neurology / ED team
  // runs daily -- the STESS status-epilepticus prognosis, the 2HELPS2B cEEG
  // seizure-risk lookup, the MESS first-seizure recurrence rule (id distinct
  // from the v109 mangled-extremity MESS), the POUND migraine mnemonic, and the
  // HINTS / HINTS-plus central-vs-peripheral vestibular exam. All five are
  // Class A (fixed point weights / mnemonic / classification / compiled lookup,
  // journal+author citations -- no staleness row). views/group-v120.js,
  // lib/neuro-v120.js.
  { id: 'stess',                  name: 'STESS (status epilepticus severity)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'helps2b',                name: '2HELPS2B (cEEG seizure risk)',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mess-first-seizure',     name: 'MESS (first-seizure recurrence risk)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pound-migraine',         name: 'POUND (migraine likelihood)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hints',                  name: 'HINTS / HINTS-plus (vestibular exam)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v121 (Wave 4 of the spec-v100 program): four neuromuscular-emergency
  // instruments the neurology / neurocritical-care team runs to predict
  // respiratory failure and grade disease -- the EGRIS respiratory-insufficiency
  // score and mEGOS outcome score in Guillain-Barre syndrome, the Brighton GBS
  // diagnostic-certainty level, and the MGFA clinical classification + MG-ADL in
  // myasthenia gravis. All four are Class A (fixed point weights / case
  // definition / classification + ordinal sum, journal+author citations -- no
  // staleness row). views/group-v121.js, lib/neuro-v121.js.
  { id: 'egris',                  name: 'EGRIS (GBS respiratory-failure risk)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'megos',                  name: 'mEGOS (GBS walking-outcome score)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hughes-gbs',            name: 'Hughes Functional Grading Scale (GBS disability)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'brighton-gbs',           name: 'Brighton GBS Criteria (certainty level)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mgfa',                   name: 'MGFA class + MG-ADL (myasthenia severity)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v122 (Wave 4 of the spec-v100 program): three general-neurology and
  // rehabilitation instruments that cross specialty lines -- the Hachinski
  // Ischemic Score (vascular vs Alzheimer-type dementia), the Modified Ashworth
  // Scale (spasticity grade, the PM&R / physical-therapy bedside standard), and
  // the Bickerstaff brainstem-encephalitis diagnostic checklist. All three are
  // Class A (fixed point weights / ordinal scale / diagnostic checklist,
  // journal+author citations -- no staleness row). views/group-v122.js,
  // lib/neuro-v122.js.
  { id: 'hachinski',              name: 'Hachinski Ischemic Score (dementia type)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'modified-ashworth',      name: 'Modified Ashworth Scale (spasticity grade)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bickerstaff',            name: 'Bickerstaff Brainstem Encephalitis Criteria',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v123 (Wave 4 closer of the spec-v100 program): five public-domain /
  // free-to-use psychiatry instruments -- the AIMS tardive-dyskinesia movement
  // scale (NIMH public domain), the Bush-Francis Catatonia Rating Scale, the
  // Barnes Akathisia Rating Scale, the SCOFF eating-disorder screen (free in the
  // BMJ source), and the CES-D depression scale (NIMH public domain). All five are
  // Class A (fixed ordinal scales / item sets, journal+manual citations -- no
  // staleness row); the copyrighted psychiatry instruments (BDI, PANSS, MoCA, ...)
  // stay on the spec-v100 §8 exclusion list. views/group-v123.js, lib/psych-v123.js.
  { id: 'aims-tardive',           name: 'AIMS (tardive dyskinesia severity)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bfcrs',                  name: 'Bush-Francis Catatonia Rating Scale (BFCRS)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bars-akathisia',         name: 'Barnes Akathisia Rating Scale',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'scoff',                  name: 'SCOFF (eating-disorder screen)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ces-d',                  name: 'CES-D (depression scale)',                         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v124 (Wave 5 opener of the spec-v100 program): six hepatology
  // function-and-fibrosis instruments read beside meld-childpugh and fib4 -- the
  // ALBI objective liver-function grade, MELD-XI (INR-excluding MELD), the Forns
  // HCV-fibrosis index, the BARD NAFLD advanced-fibrosis rule-out, the Fatty Liver
  // Index steatosis probability, and the Lok cirrhosis-probability model. All six
  // are Class A (fixed derivation coefficients; journal+author citations -- no
  // staleness row). views/group-v124.js, lib/hep-v124.js.
  { id: 'albi-grade',             name: 'ALBI grade (albumin-bilirubin liver function)',    group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'meld-xi',                name: 'MELD-XI (MELD excluding INR)',                     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'forns-index',            name: 'Forns Index (HCV fibrosis)',                       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bard-score',             name: 'BARD Score (NAFLD advanced fibrosis)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fatty-liver-index',      name: 'Fatty Liver Index (steatosis probability)',        group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lok-index',              name: 'Lok Index (cirrhosis probability)',                group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v125 (Wave 5 of the spec-v100 program): five hepatology severity and
  // encephalopathy instruments completing the acute-hepatology cluster -- the
  // pediatric PELD listing score, the CLIF-C ACLF acute-on-chronic-liver-failure
  // mortality model, the Glasgow Alcoholic Hepatitis Score, the West Haven hepatic-
  // encephalopathy grade, and the Hepatic Steatosis Index. All five are Class A
  // (fixed coefficients / bands / criteria; journal+author citations -- no staleness
  // row). views/group-v125.js, lib/hep-v125.js.
  { id: 'peld-score',             name: 'PELD (pediatric end-stage liver disease)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'clif-c-aclf',            name: 'CLIF-C ACLF (acute-on-chronic liver failure)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hrs-aki',                name: 'HRS-AKI Criteria (Hepatorenal Syndrome, 2024)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'forrest-classification', name: 'Forrest Classification (Bleeding Peptic Ulcer)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mallampati',             name: 'Modified Mallampati Classification',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gold-coast-als',         name: 'Gold Coast Criteria (ALS diagnosis, 2020)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'leipzig-wilson',         name: 'Leipzig Score (Wilson Disease diagnosis)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'systemic-mastocytosis',  name: 'WHO Criteria (Systemic Mastocytosis)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cluster-headache-ichd3', name: 'ICHD-3 Criteria (Cluster Headache)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'migraine-ichd3',         name: 'ICHD-3 Criteria (Migraine, with and without aura)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'moh-ichd3',              name: 'ICHD-3 Criteria (Medication-Overuse Headache)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'trigeminal-neuralgia-ichd3', name: 'ICHD-3 Criteria (Trigeminal Neuralgia)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tension-headache-ichd3', name: 'ICHD-3 Criteria (Tension-Type Headache)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'indomethacin-headache-ichd3', name: 'ICHD-3 Criteria (Indomethacin-Responsive Headaches)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sunct-suna-ichd3',       name: 'ICHD-3 Criteria (SUNCT and SUNA)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ghent-marfan',           name: 'Revised Ghent Nosology (Marfan Syndrome)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'heds-2017',              name: '2017 Criteria (Hypermobile Ehlers-Danlos)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nmosd-2015',             name: '2015 Criteria (Neuromyelitis Optica Spectrum)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'autoimmune-encephalitis', name: 'Graus Criteria (Autoimmune Encephalitis)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'igg4-rd-2020',           name: '2020 RCD Criteria (IgG4-Related Disease)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ph-hemodynamics-2022',   name: 'Pulmonary Hypertension Hemodynamics (2022)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ntm-pulmonary',          name: 'ATS/IDSA Criteria (NTM Pulmonary Disease)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cf-diagnosis',           name: '2017 Consensus Criteria (Cystic Fibrosis)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ohs-diagnosis',          name: 'Obesity Hypoventilation Syndrome (2019 ATS)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aat-deficiency',         name: 'Alpha-1 Antitrypsin Level and Genotype',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'quintero-ttts',          name: 'Quintero Staging (Twin-Twin Transfusion)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'triple-i',               name: 'Triple I Framework (Intraamniotic Infection)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'figo-pas',               name: 'FIGO Grading (Placenta Accreta Spectrum)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'poi-diagnosis',          name: 'ESHRE Criteria (Premature Ovarian Insufficiency)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acromegaly-biochem',     name: 'Acromegaly Biochemical Diagnosis (IGF-1 + OGTT)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'four-ts-hit',            name: '4Ts Score (Heparin-Induced Thrombocytopenia)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'masld-criteria',         name: 'MASLD and MetALD Criteria (2023 nomenclature)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'clinical-obesity',       name: 'Clinical vs Preclinical Obesity (2025 Commission)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'af-stages-2023',         name: 'Atrial Fibrillation Stages (2023 guideline)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hf-ef-classification',   name: 'Heart Failure by Ejection Fraction (HFimpEF)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'diabetes-diagnosis',     name: 'Diabetes and Prediabetes Diagnostic Criteria',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hf-stages-abcd',         name: 'Heart Failure Stages A to D (ACC/AHA)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bp-categories',          name: 'Blood Pressure Categories (ACC/AHA)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aortic-stenosis-stage',  name: 'Aortic Stenosis Stages A to D (ACC/AHA)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mitral-stenosis-stage',  name: 'Mitral Stenosis Stages A to D (ACC/AHA)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aortic-regurgitation-stage', name: 'Aortic Regurgitation Stages A to D (ACC/AHA)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mitral-regurgitation-stage', name: 'Primary Mitral Regurgitation Stages A to D',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tricuspid-regurgitation-stage', name: 'Tricuspid Regurgitation Stages A to D',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'secondary-mitral-regurgitation-stage', name: 'Secondary Mitral Regurgitation Stages A to D', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rope-score', name: 'RoPE Score (Risk of Paradoxical Embolism)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rassi-chagas', name: 'Rassi Score for Chagas Heart Disease', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sbp-ascitic-fluid', name: 'Ascitic Fluid Criteria for Bacterial Peritonitis', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'constrictive-pericarditis-echo', name: 'Constrictive Pericarditis Echo Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gastric-emptying-scintigraphy', name: 'Gastric Emptying Study Grade', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'narcolepsy-criteria', name: 'Narcolepsy Criteria (Type 1 and Type 2)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rls-criteria', name: 'Restless Legs Syndrome Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aom-criteria', name: 'Acute Otitis Media Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'who-hearing-grade', name: 'WHO Grades of Hearing Loss', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'priapism-gas', name: 'Priapism Cavernous Blood Gas Classification', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mh-grading-scale', name: 'Malignant Hyperthermia Clinical Grading Scale', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sea-guideline', name: 'Spinal Epidural Abscess Decision Guideline', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mchat-rf', name: 'M-CHAT-R/F Toddler Autism Screen', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'blood-lead', name: 'CDC Blood Lead Reference Value', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'methemoglobin', name: 'Methemoglobin Level Interpretation', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'carboxyhemoglobin', name: 'Carboxyhemoglobin Level Interpretation', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'broset', name: 'Broset Violence Checklist', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'who-severe-malaria', name: 'WHO Severe Malaria Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1550: the first field-health tile (spec-v1540).
  { id: 'who-anemia-hb', name: 'Anemia by Hemoglobin (WHO 2024 Cutoffs, Elevation and Smoking)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pertussis-case-def', name: 'CDC/CSTE Pertussis Case Definition', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eortc-msg-ifd', name: 'EORTC/MSGERC Invasive Fungal Disease Definitions', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nms-criteria', name: 'Neuroleptic Malignant Syndrome Diagnostic Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'measles-case-def', name: 'CDC/CSTE Measles Case Definition', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lyme-two-tier', name: 'CDC Two-Tier Lyme Serology Algorithm', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'clabsi-lcbi', name: 'NHSN CLABSI Definition', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cauti-nhsn', name: 'NHSN CAUTI Definition', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nhsn-vae', name: 'NHSN Ventilator-Associated Event (VAE)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ishoo-angioedema', name: 'Ishoo Angioedema Staging', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'membranous-risk', name: 'KDIGO Membranous Nephropathy Risk', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cancer-cachexia', name: 'Cancer Cachexia Consensus Definition', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ewgsop2', name: 'EWGSOP2 Sarcopenia Algorithm', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vitamin-d-level', name: '25-Hydroxyvitamin D Level Interpretation', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'polyp-surveillance', name: 'Post-Polypectomy Surveillance Interval', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ipmn-fukuoka', name: 'Fukuoka Guidelines (Branch-Duct IPMN)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eat-sleep-console', name: 'Eat, Sleep, Console (neonatal opioid withdrawal)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'niosh-lifting', name: 'NIOSH Lifting Equation', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'noise-exposure', name: 'Occupational Noise Exposure Limits', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'osha-noise-dose', name: 'OSHA Noise Dose and 8-Hour TWA From a Day of Exposures (29 CFR 1910.95 App. A)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'osha-standard-threshold-shift', name: 'OSHA Standard Threshold Shift With Age Correction (29 CFR 1910.95(g), App. F)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'osha-lead-medical-removal', name: 'OSHA Lead Standard: Blood Lead Testing, Medical Removal and Return (29 CFR 1910.1025)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fmcsa-bp-certification', name: 'Commercial Driver (DOT) Blood Pressure Stage and Certification Interval (FMCSA)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fmcsa-hearing-standard', name: 'Commercial Driver (DOT) Hearing Standard: Whisper Test or Audiometric Average (FMCSA)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'osha-lead-airborne-pel-shift', name: 'OSHA Airborne Lead Limit for a Work Day Over 8 Hours (29 CFR 1910.1025(c)(2))', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hiv-pep-occupational', name: 'Occupational HIV Exposure (PEP decision)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'feno', name: 'FeNO Interpretation (ATS 2011)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'home-oxygen', name: 'Home Oxygen Qualifying Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'methacholine', name: 'Methacholine Challenge Interpretation', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pef-zones', name: 'Peak Flow Action-Plan Zones', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lvp-albumin', name: 'Post-Paracentesis Albumin', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tryptase', name: 'Acute Tryptase Rise (mast cell activation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gadolinium-nsf', name: 'Gadolinium and NSF Risk', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'last-lipid', name: 'Lipid Rescue for Local Anesthetic Toxicity', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'preop-fasting', name: 'Preoperative Fasting Intervals', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pci-surgery-timing', name: 'Surgery Timing After Coronary Stenting', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'periop-bridging', name: 'Periprocedural Anticoagulant Bridging', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'skin-tear', name: 'ISTAP Skin Tear Classification', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iad-globiad', name: 'GLOBIAD (incontinence-associated dermatitis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'marsi', name: 'Medical Adhesive-Related Skin Injury (MARSI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cuff-leak', name: 'Cuff Leak Test', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dka-resolution', name: 'DKA Resolution Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'taco-trali', name: 'TACO vs TRALI', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v907: which published definition of hepatic veno-occlusive disease / sinusoidal
  // obstruction syndrome a post-transplant picture meets. views/group-v907.js,
  // lib/vod-sos-v907.js, mcp/adapters/vod-sos-v907.js.
  { id: 'vod-sos', name: 'Hepatic VOD / SOS definitions (Seattle, Baltimore, EBMT 2016)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v908: whether a liver-injury lab set meets Hy's Law, and the potential-case
  // distinction it is most often collapsed into. views/group-v908.js, lib/hys-law-v908.js,
  // mcp/adapters/hys-law-v908.js.
  { id: 'hys-law', name: 'Hy\'s Law (drug-induced liver injury)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v909: the four threshold definitions of biochemical response to ursodeoxycholic
  // acid, which disagree with each other. views/group-v909.js, lib/udca-response-v909.js,
  // mcp/adapters/udca-response-v909.js.
  { id: 'udca-response', name: 'Ursodeoxycholic acid response criteria (PBC)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v910: the NON-acetaminophen arm of the King's College criteria. A different set of
  // variables from the acetaminophen arm in kings-college, not a second way of scoring it.
  // views/group-v910.js, lib/kings-college-nonapap-v910.js,
  // mcp/adapters/kings-college-nonapap-v910.js.
  { id: 'kings-college-nonapap', name: 'King\'s College criteria (non-acetaminophen ALF)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v911: the NIH 2014 global severity of CHRONIC graft-versus-host disease, beside the
  // two acute-GVHD tiles. views/group-v911.js, lib/cgvhd-severity-v911.js,
  // mcp/adapters/cgvhd-severity-v911.js.
  { id: 'cgvhd-severity', name: 'Chronic GVHD global severity (NIH 2014)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v912: the NICHD three-tier fetal heart rate categories. Category II is a residual,
  // and Category III needs ABSENT variability, not minimal. views/group-v912.js,
  // lib/nichd-fhr-v912.js, mcp/adapters/nichd-fhr-v912.js.
  { id: 'nichd-fhr', name: 'NICHD fetal heart rate category (I, II, III)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'uterine-activity', name: 'Uterine Activity (Tachysystole and Montevideo Units)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v920: the reference change value. A change inside it is never reported as stable.
  // views/group-v920.js, lib/reference-change-value-v920.js,
  // mcp/adapters/reference-change-value-v920.js.
  { id: 'reference-change-value', name: 'Reference change value (serial lab results)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v921: the sigma metric of a laboratory method. Every result names the goal the
  // answer belongs to. views/group-v921.js, lib/sigma-metric-v921.js,
  // mcp/adapters/sigma-metric-v921.js.
  { id: 'sigma-metric', name: 'Sigma metric (laboratory method performance)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'levey-jennings-limits', name: 'Levey-Jennings Control Limits: Mean, SD and CV From a QC Series', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'westgard-multirule', name: 'Westgard Multirule QC Evaluation (Two Levels, Across Runs)', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'clia-pt-acceptance', name: 'CLIA Proficiency Testing Acceptance Limit (Chemistry and Hematology)', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'pt-event-score', name: 'CLIA Proficiency Testing Event Score and the 80% Rule', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'calibration-verification', name: 'Calibration Verification: Recovery and Reportable Range (CLIA)', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'turnaround-time-percentile', name: 'Lab Turnaround Time: Median and 90th Percentile', group: 'E', audiences: ['clinicians', 'educators'], clinical: false },
  { id: 'hardy-weinberg-carrier', name: 'Carrier Frequency From Disease Incidence (Hardy-Weinberg)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'residual-carrier-risk', name: 'Residual Carrier Risk After a Negative Carrier Screen', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'recessive-couple-risk', name: 'Autosomal Recessive Risk to a Pregnancy From Both Carrier Risks', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'x-linked-bayes-risk', name: 'X-Linked Carrier Risk Revised by Unaffected Sons (Bayes)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'coefficient-of-relationship', name: 'Consanguinity: Coefficients of Inbreeding and Relationship (Wright)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bayes-risk-table', name: 'Bayesian Risk Table: Prior, Conditional, Joint and Posterior', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acmg-variant-classify', name: 'ACMG/AMP Variant Class From Evidence Codes', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'max-credible-allele-frequency', name: 'Maximum Credible Allele Frequency (Whiffin)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vcf-variant-lookup', name: 'Genotype at a Position in My VCF', group: 'E', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'vcf-qc-summary', name: 'VCF Summary: Variant Counts, Ti/Tv and Zygosity', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'kdri-kdpi', name: 'Kidney Donor Profile Index (KDPI) and Kidney Donor Risk Index (KDRI)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'epts-score', name: 'Estimated Post-Transplant Survival (EPTS) Score', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ischemia-time-clock', name: 'Organ Recovery and Implant Time Intervals (Ischemia Clock)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'donor-recipient-size-match', name: 'Donor-to-Recipient Weight, Height and BSA Ratios (Size Match)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v922: Cohen's kappa, with the prevalence and bias indices that explain a low kappa
  // beside high agreement. views/group-v922.js, lib/cohens-kappa-v922.js,
  // mcp/adapters/cohens-kappa-v922.js.
  { id: 'cohens-kappa', name: 'Cohen\'s kappa (two raters, yes/no)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v923: analytical goals from biological variation. All three tiers print, because
  // "the" specification is not a thing. views/group-v923.js,
  // lib/biological-variation-goals-v923.js, mcp/adapters/biological-variation-goals-v923.js.
  { id: 'biological-variation-goals', name: 'Analytical goals from biological variation', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v924: Bland-Altman limits of agreement, reported with their own confidence
  // intervals. views/group-v924.js, lib/bland-altman-v924.js,
  // mcp/adapters/bland-altman-v924.js.
  { id: 'bland-altman', name: 'Bland-Altman limits of agreement', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v925: the delta check. Thresholds are local, so none are supplied and none are
  // assumed. views/group-v925.js, lib/delta-check-v925.js, mcp/adapters/delta-check-v925.js.
  { id: 'delta-check', name: 'Delta check (change from the last result)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v927: inspiratory airway resistance, and the peak-versus-plateau distinction it
  // exists to make. views/group-v927.js, lib/airway-resistance-v927.js,
  // mcp/adapters/airway-resistance-v927.js.
  { id: 'airway-resistance', name: 'Airway resistance (peak minus plateau)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v928: auto-PEEP by an end-expiratory hold, and the error it puts into the driving
  // pressure. views/group-v928.js, lib/auto-peep-v928.js, mcp/adapters/auto-peep-v928.js.
  { id: 'auto-peep', name: 'Auto-PEEP (end-expiratory hold)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v932: the hepatic iron index, where the reporting unit is the whole trap -- a
  // microgram figure read as micromolar overstates it fifty-six-fold. views/group-v932.js,
  // lib/hepatic-iron-index-v932.js, mcp/adapters/hepatic-iron-index-v932.js.
  { id: 'hepatic-iron-index', name: 'Hepatic iron index (Bassett)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v958: the VExUS grade, where mild waveforms deliberately do not count and a dilated
  // IVC on its own is 41% specific. views/group-v958.js, lib/vexus-v958.js,
  // mcp/adapters/vexus-v958.js.
  { id: 'vexus', name: 'VExUS grade (venous excess ultrasound)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v1061: the Short Opiate Withdrawal Scale, the patient-reported sibling of COWS. Ten
  // symptoms, 0-3 each, and NO published severity bands -- the tile says so, because a reader who
  // has used COWS will expect four. views/group-v1061.js, lib/sows-v1061.js,
  // mcp/adapters/sows-v1061.js.
  { id: 'sows', name: 'SOWS (Short Opiate Withdrawal Scale)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v1062: the OTHER SOWS -- Handelsman 1987's sixteen-item Subjective scale, which shares an
  // acronym with the Short scale above and is a different instrument. Both tiles say so.
  // views/group-v1062.js, lib/sows-subjective-v1062.js, mcp/adapters/sows-subjective-v1062.js.
  { id: 'sows-subjective', name: 'SOWS (Subjective Opiate Withdrawal Scale, Handelsman)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v1240: four gallbladder and biliary grades that each get read wrongly in a specific place,
  // so each tile derives the grade from the findings rather than asking for it.
  // views/group-v1240.js, lib/parkland-gallbladder-v1240.js, lib/nassar-gallbladder-v1240.js,
  // lib/aast-cholecystitis-v1240.js, lib/csendes-mirizzi-v1240.js,
  // mcp/adapters/<id>-v1240.js, one per tile.
  { id: 'parkland-gallbladder', name: 'Parkland Grading Scale for Cholecystitis', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nassar-gallbladder', name: 'Nassar Operative Difficulty Grade (Laparoscopic Cholecystectomy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aast-cholecystitis', name: 'AAST Severity Grade for Acute Cholecystitis', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'csendes-mirizzi', name: 'Csendes Classification of Mirizzi Syndrome', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v1241: four classifications that each sit beside one already here and answer a different
  // question from it -- AO Spine TL against TLICS, AO Spine subaxial against SLIC, Herbert against
  // Russe, and Lenke, which the catalog measured the parts of (Cobb, Risser) but never assembled.
  // views/group-v1241.js, lib/ao-spine-tl-v1241.js, lib/ao-spine-subaxial-v1241.js,
  // lib/herbert-scaphoid-v1241.js, lib/lenke-scoliosis-v1241.js, mcp/adapters/<id>-v1241.js.
  { id: 'ao-spine-tl', name: 'AO Spine Thoracolumbar Injury Classification (TL AOSIS)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ao-spine-subaxial', name: 'AO Spine Subaxial Cervical Spine Injury Classification', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'allen-ferguson', name: 'Allen and Ferguson Classification (Subaxial Cervical Spine Injury)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'herbert-scaphoid', name: 'Herbert Classification (Scaphoid Fracture)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lenke-scoliosis', name: 'Lenke Classification (Adolescent Idiopathic Scoliosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v1242: four vascular classifications, each describing an artery the catalog already
  // described another way -- Stanford beside DeBakey, ECST beside NASCET, Rutherford's ACUTE classes
  // beside his chronic categories, and the endoleak types, which had no tile at all.
  // views/group-v1242.js, lib/stanford-dissection-v1242.js, lib/ecst-carotid-v1242.js,
  // lib/endoleak-type-v1242.js, lib/rutherford-ali-v1242.js, mcp/adapters/<id>-v1242.js.
  { id: 'stanford-dissection', name: 'Stanford Classification (Aortic Dissection)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ecst-carotid', name: 'ECST Carotid Stenosis (with NASCET conversion)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'endoleak-type', name: 'Endoleak Classification (after EVAR)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rutherford-ali', name: 'Rutherford Classification (Acute Limb Ischemia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v1243: four things a liver clinic or an endoscopy reports that the catalog could not.
  // views/group-v1243.js, lib/sarin-gastric-varices-v1243.js, lib/hill-grade-v1243.js,
  // lib/hepatopulmonary-syndrome-v1243.js, lib/portopulmonary-hypertension-v1243.js,
  // mcp/adapters/<id>-v1243.js.
  { id: 'sarin-gastric-varices', name: 'Sarin Classification (Gastric Varices)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hill-grade', name: 'Hill Grade (Gastroesophageal Flap Valve)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hepatopulmonary-syndrome', name: 'Hepatopulmonary Syndrome Criteria & Severity', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'portopulmonary-hypertension', name: 'Portopulmonary Hypertension Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v960: the mTICI reperfusion grade, and the one option where it and the original TICI
  // scale call the same angiogram a success and a failure. views/group-v960.js,
  // lib/tici-v960.js, mcp/adapters/tici-v960.js.
  { id: 'tici', name: 'mTICI reperfusion grade (stroke thrombectomy)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gahs',                   name: 'Glasgow Alcoholic Hepatitis Score (GAHS)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'west-haven-he',          name: 'West Haven HE grade (hepatic encephalopathy)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hepatic-steatosis-index', name: 'Hepatic Steatosis Index (NAFLD screen)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v126 (Wave 5 of the spec-v100 program): six GI disease-activity and
  // pancreatitis-severity instruments -- the CDAI Crohn's activity index, the
  // UCEIS UC endoscopic index, the SES-CD Crohn's endoscopic score, the HAPS
  // harmless-pancreatitis gate, the Balthazar CT severity index, and the modified
  // Marshall organ-dysfunction score. Five are Class A; modified-marshall is Class
  // B (revisable Revised-Atlanta definition -> documentation-only citation-staleness
  // row, on-publication cadence). views/group-v126.js, lib/gi-v126.js.
  { id: 'cdai-crohns',            name: 'CDAI (Crohn\'s Disease Activity Index)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'uceis',                  name: 'UCEIS (UC endoscopic severity)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ses-cd',                 name: 'SES-CD (Crohn\'s endoscopic score)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'haps',                   name: 'HAPS (harmless acute pancreatitis)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ctsi-balthazar',         name: 'CT Severity Index (Balthazar, pancreatitis)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'modified-marshall',      name: 'Modified Marshall organ-dysfunction score',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v127 (Wave 5 of the spec-v100 program): four nephrology-prognosis and
  // AKI-staging instruments beside egfr-suite / ckd-staging / ktv-urr / kdigo-aki
  // -- the Tangri KFRE kidney-failure-risk equation, RIFLE and AKIN AKI staging,
  // and the Flythe ultrafiltration-rate threshold. All four are Class A (fixed
  // coefficients / consensus criteria; journal+author citations -- no staleness
  // row). views/group-v127.js, lib/nephro-v127.js.
  { id: 'kfre',                   name: 'KFRE (kidney failure risk equation)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rifle-aki',              name: 'RIFLE criteria (AKI staging)',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'akin-aki',               name: 'AKIN criteria (AKI staging)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ufr-dialysis',           name: 'Ultrafiltration rate (dialysis)',                  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v128: renal excretion & dialysis math (Wave 5). Five Group E tiles that
  // extend the fractional-excretion family (fena-feurea) and dialysis adequacy
  // (ktv-urr). All Class A (fixed arithmetic / kinetic forms; journal+author
  // citations, no ISSUER_PATTERN trip -> no citation-staleness row).
  // views/group-v128.js, lib/renal-v128.js.
  { id: 'fepo4',                  name: 'Fractional excretion of phosphate (FEPO4)',        group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'femg',                   name: 'Fractional excretion of magnesium (FEMg)',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'npcr-pna',               name: 'nPCR / nPNA (dialysis protein catabolic rate)',    group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'std-ktv',                name: 'Standard Kt/V (weekly dialysis dose)',             group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v129: acid-base compensation & gaps (Wave 5). Six Group E tiles that
  // complete the compensation set winters opened and add the physicochemical
  // (Stewart) and urine-gap views beside anion-gap-dd. All Class A (fixed
  // physiologic formulas / compensation coefficients; journal+author citations,
  // no ISSUER_PATTERN trip -> no citation-staleness row).
  // views/group-v129.js, lib/acidbase-v129.js.
  { id: 'stewart-sid-sig',        name: 'Stewart SID / strong ion gap (SIG)',              group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'base-excess',            name: 'Base excess (Van Slyke, Hgb-corrected)',          group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'resp-acidosis-compensation', name: 'Expected HCO3 (respiratory acidosis)',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'resp-alkalosis-compensation', name: 'Expected HCO3 (respiratory alkalosis)',       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'met-alkalosis-compensation', name: 'Expected PaCO2 (metabolic alkalosis)',          group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'urine-osmolal-gap',      name: 'Urine osmolal gap (urinary NH4+ estimate)',       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v130: urology prostate metrics & risk (Wave 5). Opens the prostate-
  // cancer surface: four Group E volumetry/PSA-kinetics tiles and two Group G
  // risk classifications. All Class A (fixed geometric/arithmetic formulas and
  // fixed published classification tables; journal+author citations, no
  // ISSUER_PATTERN trip -> no citation-staleness row).
  // views/group-v130.js, lib/uro-v130.js.
  { id: 'prostate-volume',        name: 'Prostate volume (ellipsoid)',                     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'psa-density',            name: 'PSA density',                                      group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'psa-velocity',           name: 'PSA velocity',                                     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'psa-doubling-time',      name: 'PSA doubling time',                               group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'damico-prostate-risk',   name: 'D’Amico prostate-cancer risk classification',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gleason-grade-group',    name: 'Gleason Grade Group (ISUP)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nen-who-grade',          name: 'WHO Grade (Neuroendocrine Neoplasm, Ki-67 and mitoses)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v131: urology renal-mass, kidney-stone & torsion scores (Wave 5
  // close). Five Group G ordinal/threshold instruments closing the urology
  // cluster begun in v130. All Class A (fixed published point tables;
  // journal+author citations, no ISSUER_PATTERN trip -> no citation-staleness
  // row). roks-stone-recurrence was scoped but is DEFERRED (its nomogram points
  // are not recoverable from open sources; see lib/uro-v131.js + docs/spec-v131.md).
  // views/group-v131.js, lib/uro-v131.js.
  { id: 'capra-score',            name: 'CAPRA prostate-cancer risk score (UCSF)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'renal-nephrometry',      name: 'R.E.N.A.L. nephrometry score (renal mass)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'padua-renal',            name: 'PADUA renal-tumor complexity score',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'stone-nephrolithometry', name: 'S.T.O.N.E. nephrolithometry (PCNL complexity)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'twist-score',            name: 'TWIST score (testicular torsion)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v132 (Wave 6 of the spec-v100 program): the thrombotic-microangiopathy /
  // coagulopathy cluster beside four-ts and khorana. views/group-v132.js,
  // lib/heme-v132.js. All Group G, Class A (journal+author citations).
  { id: 'plasmic-ttp',            name: 'PLASMIC score (TTP / ADAMTS13 probability)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'french-ttp',             name: 'French TTP score (ADAMTS13 probability)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'jaam-dic',               name: 'JAAM DIC score (acute disseminated intravascular coagulation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ipset-thrombosis',       name: 'Revised IPSET-thrombosis (essential thrombocythemia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cisne',                  name: 'CISNE (stable febrile-neutropenia complication risk)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v134 (Wave 6 of the spec-v100 program): the plasma-cell and myeloid-
  // neoplasm staging cluster beside ipss-r-mds and flipi. views/group-v134.js,
  // lib/onc-v134.js (RV134). All Group G; five Class A (journal+author citations),
  // myeloma-r-iss Class B (IMWG working-group definition -> citation-staleness row).
  { id: 'myeloma-iss',            name: 'Multiple myeloma ISS stage',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'myeloma-r-iss',          name: 'Revised ISS (R-ISS) for multiple myeloma',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'myeloma-r2-iss',         name: 'Second-Revision ISS (R2-ISS) for multiple myeloma', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mgus-risk',              name: 'Mayo MGUS progression-risk stratification',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dipss-mf',               name: 'DIPSS (myelofibrosis survival score)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dipss-plus-mf',          name: 'DIPSS-Plus (myelofibrosis survival score)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v135 (Wave 6 of the spec-v100 program): the lymphoma / CLL prognostic-
  // index cluster beside flipi and ipss-r-mds. views/group-v135.js,
  // lib/lymphoma-v135.js (RV135). All Group G, all Class A (journal+author
  // citations -- no ISSUER_PATTERN trip, no citation-staleness row).
  { id: 'r-ipi',                  name: 'Revised IPI (R-IPI) for DLBCL',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nccn-ipi',               name: 'NCCN-IPI for DLBCL',                              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gelf-criteria',          name: 'GELF high-tumor-burden criteria (follicular lymphoma)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hodgkin-ips',            name: 'Hasenclever IPS (advanced Hodgkin lymphoma)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cll-ipi',                name: 'CLL International Prognostic Index (CLL-IPI)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v136 (Wave 6 of the spec-v100 program): the endocrine / metabolic index
  // cluster beside eag-a1c. views/group-v136.js, lib/endo-v136.js (RV136). The
  // three insulin-resistance surrogates sit in Clinical Math & Conversions
  // (Group E); metabolic-syndrome and the OST/ORAI DXA pre-screen sit in Clinical
  // Scoring & Risk (Group G). metabolic-syndrome is Class B (revisable consensus
  // definition -> citation-staleness row); the other four are Class A.
  { id: 'homa-ir',                name: 'HOMA-IR (insulin resistance) + HOMA-%B',          group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'quicki',                 name: 'QUICKI (insulin sensitivity index)',              group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tyg-index',              name: 'Triglyceride-Glucose (TyG) index',                group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v269: METS-IR, a fasting-insulin-free insulin-resistance surrogate joining the
  // spec-v136 metabolic cluster. lib/metabolic-v269.js, RV269. Verified absent (spec-v85
  // 6.2); computes a lab-derived index, no diagnosis or treatment order (spec-v11 5.3).
  // Higher = more insulin-resistant; no universal cut-point (spec-v97).
  { id: 'mets-ir',                name: 'METS-IR (Metabolic Score for Insulin Resistance)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v273: TyG-BMI, the triglyceride-glucose index scaled by BMI. lib/metabolic-v273.js,
  // RV273. Verified absent (spec-v85 6.2); computes a lab-derived index, no diagnosis or
  // treatment order (spec-v11 5.3). Higher = more insulin-resistant; no universal cut-point.
  { id: 'tyg-bmi',                name: 'TyG-BMI (Triglyceride-Glucose-BMI Index)',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'metabolic-syndrome',     name: 'Metabolic Syndrome (Harmonized / IDF)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'osteoporosis-prescreen', name: 'OST / ORAI Osteoporosis DXA Pre-Screen',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v137 (Wave 6 of the spec-v100 program, CLOSING spec): the infectious-
  // disease risk-score cluster beside the CAP severity tools (curb-65, psi,
  // smart-cop). views/group-v137.js, lib/id-v137.js (RV137). All Group G, all
  // Class A (journal+author citations -- no ISSUER_PATTERN trip, no citation-
  // staleness row). SOURCE-GOVERNANCE: covid-gram reports the published logistic
  // probability with NO invented risk tiers (the authors define none) and a
  // calibration caveat (betas = ln of the published odds ratios; intercept from
  // the paper's 1-sig-fig constant); vacs-index quotes only the two published
  // mortality anchors over a continuous curve (no fabricated per-band lookup).
  { id: 'isaric-4c-mortality',    name: 'ISARIC 4C Mortality Score (COVID-19)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'covid-gram',             name: 'COVID-GRAM Critical Illness Risk Score',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'candida-score',          name: 'Candida Score (León, invasive candidiasis)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vacs-index',             name: 'VACS Index 1.0 (HIV mortality)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'regiscar-dress',         name: 'RegiSCAR Score for DRESS',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v138 (Wave 7 OPENER of the spec-v100 program): the obstetrics /
  // maternal-fetal-medicine cluster beside the dating / induction tiles
  // (due-date, preg-dating, bishop, bpp). views/group-v138.js, lib/ob-v138.js
  // (RV138). hadlock-efw, afi, barnhart-hcg, iom-gwg sit in Clinical Math &
  // Conversions (Group E); fullpiers and minipiers in Clinical Scoring & Risk
  // (Group G). afi and iom-gwg are Class B (ACOG oligo/poly thresholds and the
  // IOM/ACOG-CO-548 gain ranges are revisable -> citation-staleness rows); the
  // other four are Class A. COEFFICIENTS RE-FETCHED, never recalled (spec-v97):
  // the Hadlock four-parameter log10 model, the fullPIERS / miniPIERS logistic
  // coefficients (SpO2 enters fullPIERS only via the platelet interaction; GA and
  // SBP enter miniPIERS as natural logs), and the Barnhart 53%/48h minimal rise.
  { id: 'hadlock-efw',            name: 'Hadlock Estimated Fetal Weight (BPD/HC/AC/FL)',    group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fullpiers',              name: 'fullPIERS (pre-eclampsia adverse-outcome risk)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'minipiers',              name: 'miniPIERS (bedside pre-eclampsia risk)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'afi',                    name: 'Amniotic Fluid Index (AFI)',                       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'barnhart-hcg',           name: 'Barnhart Minimal hCG Rise (viable IUP)',           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iom-gwg',                name: 'IOM Gestational Weight Gain',                      group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v139 (Wave 7, second feature spec): the gynecology decision-rule
  // cluster -- VBAC counseling, adnexal-mass malignancy triage, PCOS, and POP-Q
  // staging. views/group-v139.js, lib/gyn-v139.js (RV139). All six are Clinical
  // Scoring & Risk (Group G). flamm-vbac substitutes for the excluded paywalled
  // Grobman MFMU calculator and iota-simple-rules for the excluded IOTA ADNEX
  // model (spec-v100 §8). roma-ovarian and rotterdam-pcos are Class B (the assay
  // cutoff and the ESHRE/ASRM consensus are revisable -> citation-staleness rows);
  // the other four are Class A. COEFFICIENTS RE-FETCHED, never recalled (spec-v97):
  // the ROMA pre/post-menopausal logistic with natural-log marker terms, the
  // RMI I/II/III U and M scaling, and the Flamm admission point weights.
  { id: 'flamm-vbac',             name: 'Flamm VBAC Score',                                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'roma-ovarian',           name: 'ROMA (Risk of Ovarian Malignancy Algorithm)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rmi-ovarian',            name: 'Risk of Malignancy Index (RMI I/II/III)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iota-simple-rules',      name: 'IOTA Simple Rules',                                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rotterdam-pcos',         name: 'Rotterdam PCOS Criteria',                          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'popq-staging',           name: 'POP-Q Staging',                                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pfdi20',                 name: 'PFDI-20 (Pelvic Floor Distress Inventory)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pfiq7',                  name: 'PFIQ-7 (Pelvic Floor Impact Questionnaire)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v140 (Wave 7, third feature spec): the pediatric / neonatal severity
  // cluster -- the newborn-nursery sepsis decision, the NICU illness score, the
  // bronchiolitis bay, the gastroenteritis room, and the pediatric-urology
  // exam. views/group-v140.js, lib/peds-v140.js (RV140). eos-calculator,
  // snappe-ii, rdai-tal, and clinical-dehydration-scale are Clinical Scoring &
  // Risk (Group G); koff-bladder-capacity is Clinical Math & Conversions
  // (Group E). All five are Class A. COEFFICIENTS RE-FETCHED, never recalled
  // (spec-v97): the Kaiser EOS prior logistic (GA quadratic, raw-°F temperature,
  // ROM fractional-power transform, incidence-specific intercept) and the
  // upper-CI exam likelihood ratios (0.41 / 5.0 / 21.2); the SNAPPE-II nine-band
  // table with the PaO2(mmHg)/FiO2(%) ratio; the RDAI/Tal sub-scores. (crib-ii,
  // the sixth proposed tile, is DEFERRED -- its Parry 2003 birth-weight x
  // gestational-age x sex matrix could be sourced from only one reproduction;
  // see docs/spec-v140.md §2.3 and lib/peds-v140.js.)
  { id: 'eos-calculator',         name: 'Neonatal Early-Onset Sepsis Calculator (Kaiser)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'snappe-ii',              name: 'SNAPPE-II',                                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rdai-tal',               name: 'RDAI / Tal Bronchiolitis Severity',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'clinical-dehydration-scale', name: 'Clinical Dehydration Scale (CDS)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'koff-bladder-capacity',  name: 'Koff Expected Bladder Capacity',                   group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v141 (Wave 7, fourth and final feature spec): pediatric growth and
  // developmental-age instruments. views/group-v141.js, lib/peds-growth-v141.js
  // (RV141), reading the verbatim CDC 2000 / WHO 2006 LMS tables compiled into
  // lib/growth-lms-data.js. All four are Clinical Math & Conversions (Group E),
  // all Class A. The LMS coefficients are re-fetched, never recalled (spec-v97):
  // transcribed byte-for-byte from the published CDC NCHS / WHO MGRS data files.
  // SCOPE: spec-v141 proposed six tiles; two are not shipped here. peds-weight-est
  // (APLS) is ALREADY LIVE from spec-v149 (Group I) -- re-adding it would
  // duplicate a live tile (spec-v85 §6.2 collision check), so it is skipped.
  // gail-bcrat (NCI Gail/BCRAT) was DEFERRED here on its binary .rda tables; it
  // shipped at spec-v1998 from the plain-text R source, checked against NCI.
  { id: 'peds-bmi-percentile',    name: 'Pediatric BMI-for-Age Percentile (CDC)',           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v169 (Data-Sourced Reference-Table program, spec-v168): the CDC 2000
  // stature-for-age and weight-for-age percentile companions to the BMI-for-age
  // tile above. views/group-v169.js, lib/peds-percentile-v169.js (RV169), reading
  // the CDC stature/weight LMS strata parsed verbatim into lib/growth-lms-data.js
  // and cross-verified against the source files' own published percentile columns
  // (spec-v97). Both Class A (Group E), kept beside their growth-percentile
  // siblings. SCOPE: spec-v169 proposed a third tile (pediatric-bp-percentile);
  // it is DEFERRED on sourcing grounds -- the AAP/NHLBI BP regression
  // coefficients are PDF-locked and not verbatim/cross-verifiable in the build
  // environment, and a wrong BP percentile mis-stages hypertension. See
  // lib/peds-percentile-v169.js header and docs/spec-v169.md.
  { id: 'cdc-stature-for-age',    name: 'CDC Stature-for-Age Percentile (2-20 yr)',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cdc-weight-for-age',     name: 'CDC Weight-for-Age Percentile (2-20 yr)',          group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'primaquine-single-low-dose', name: 'Single Low-Dose Primaquine to Stop Falciparum Transmission (WHO 2026)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'iptp-sp-schedule', name: 'Is an IPTp-SP Dose Due Today? Malaria Prevention in Pregnancy (WHO)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'smc-spaq-dose', name: 'Seasonal Malaria Chemoprevention Dose: SP plus AQ by Age (WHO)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'f75-feed-volume', name: 'F-75 Volume per Feed in Severe Malnutrition Stabilization (WHO)', group: 'N', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'f100-rutf-amount', name: 'F-100 Range and RUTF Sachets per Day in Severe Malnutrition (WHO)', group: 'N', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'sam-emergency-fluids', name: 'Rehydration, Shock and Low Blood Sugar in Severe Malnutrition (WHO)', group: 'N', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'sam-weight-gain', name: 'Weight Gain in g/kg/day During Severe Malnutrition Treatment (WHO)', group: 'N', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'who-anc-schedule', name: 'WHO Eight-Contact Antenatal Schedule: Which Visit and When Is the Next', group: 'N', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'td-pregnancy-schedule', name: 'Tetanus-Diphtheria Doses in Pregnancy (WHO 2017)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'newborn-size-category', name: 'Low Birth Weight and Preterm Categories (WHO 2022)', group: 'N', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'who-cotrimoxazole', name: 'Cotrimoxazole Prophylaxis in HIV: Who Gets It and the Dose by Weight (WHO)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'diphtheria-antitoxin-dose', name: 'Diphtheria Antitoxin Dose and Antibiotic (WHO 2024)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'enteric-fever-regimen', name: 'Typhoid (Enteric Fever) Antibiotic by Severity and Local Resistance (WHO AWaRe)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'leprosy-classify-mdt', name: 'Leprosy: Paucibacillary or Multibacillary, and the MDT Regimen (WHO 2018)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'leprosy-pep-rifampicin', name: 'Single-Dose Rifampicin for Leprosy Contacts (WHO 2018)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'snake-antivenom-indication', name: 'Is Antivenom Indicated for This Snakebite? (WHO SEARO and AFRO)', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'snakebite-syndrome', name: 'Which Snake? The Snakebite Syndromic Approach (WHO SEARO and AFRO)', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'antivenom-repeat', name: 'When to Repeat Antivenom (WHO SEARO, AFRO, and India)', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'snake-neostigmine-trial', name: 'Neostigmine Trial for Neurotoxic Snakebite: Doses and Response (WHO and India)', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'who-tpt-dose', name: 'TB Preventive Treatment Tablets by Weight: 3HP, 3HR, 6H, 4R, 1HP, 6Lfx (WHO 2024)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'tb-4-month-eligibility', name: 'Can This Child Take the 4-Month TB Regimen? (WHO, Non-Severe TB)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'who-hiv-staging', name: 'WHO Clinical Stage of HIV (Adults, Adolescents and Children)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'who-advanced-hiv', name: 'Is This Advanced HIV Disease, and What Package Applies? (WHO 2025)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'crag-screen-fluconazole', name: 'Cryptococcal Antigen Screening and Fluconazole in Advanced HIV (WHO)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'infant-hiv-test-schedule', name: 'When Is the Next HIV Test Due for an HIV-Exposed Infant? (WHO)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'vivax-radical-cure', name: 'Primaquine or Tafenoquine for Vivax Relapse, by G6PD Result (WHO 2026)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'meningitis-who-2025', name: 'Suspected Bacterial Meningitis: Lumbar Puncture, Empiric Antibiotics, Steroids, Duration (WHO 2025)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'scrub-typhus-icmr', name: 'Scrub Typhus: Case Definition and Doxycycline or Azithromycin Dose (ICMR, India)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'buruli-ulcer-category', name: 'Buruli Ulcer Category and 8-Week Antibiotic Doses (WHO)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'yaws-test-and-treat', name: 'Yaws: Case Class, Reading the Test, and Azithromycin Dose (WHO)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'leprosy-reaction-prednisolone', name: 'Prednisolone Schedule for a Type 1 Leprosy Reaction or Neuritis (WHO 2020)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'leprosy-disability-grade', name: 'WHO Leprosy Disability Grade and Eye-Hand-Foot (EHF) Score', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'scabies-diagnosis-mda', name: 'Scabies: Confirmed, Clinical or Suspected, and Ivermectin Mass Treatment (WHO 2025)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'filarial-lymphedema-stage', name: 'Lymphedema Stage in Lymphatic Filariasis (Dreyer, 7 Stages)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'podoconiosis-stage', name: 'Podoconiosis Stage (Tekola, 5 Stages)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'noma-stage', name: 'Noma (Cancrum Oris) Stage and Urgency (WHO)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'helminth-intensity', name: 'Worm Infection Intensity From an Egg Count (Kato-Katz and Urine Filtration, WHO)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'schisto-community-treatment', name: 'Community Decision: Schistosomiasis Mass Treatment Frequency (WHO 2022)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'lf-mda-regimen', name: 'Which Filariasis Mass Treatment Regimen for This Area and This Person? (WHO 2017)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'cystic-echinococcosis-stage', name: 'Hydatid Cyst: WHO Stage and First-Line Treatment (2025)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'hat-treatment', name: 'Sleeping Sickness (HAT): Stage and Which Drug (WHO 2024)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'arbovirus-admission-check', name: 'Dengue, Chikungunya, Zika or Yellow Fever: Signs That May Prompt Admission (WHO 2025)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'chikungunya-case-def', name: 'Chikungunya Case Definition (WHO/PAHO)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'zika-case-def', name: 'Zika Case Definition (WHO Interim 2016)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'yellow-fever-case-def', name: 'Yellow Fever Case Definition (WHO 2010)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'trachoma-grade', name: 'WHO Simplified Trachoma Grading (2020 Amended)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'op-atropine-titration', name: 'Organophosphate Poisoning: Atropine Dose Doubling and Infusion (Eddleston)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'scorpion-grade-india', name: 'Indian Red Scorpion Sting Grade (Mesobuthus tamulus)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'brazil-snakebite-antivenom', name: 'Snakebite Severity and Antivenom Vials in Brazil (Ministry of Health)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'lee-white-clotting-time', name: 'Lee-White Clotting Time After Snakebite (Brazil)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'brazil-scorpion-antivenom', name: 'Scorpion Sting Severity and Antivenom in Brazil (Tityus)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'brazil-spider-antivenom', name: 'Spider Bite Severity and Antivenom in Brazil (Phoneutria, Loxosceles)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'brazil-lonomia-antivenom', name: 'Lonomia Caterpillar Contact: Severity and Antivenom (Brazil)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'iron-supplement-who', name: 'Preventive Iron and Iron-Folic Acid Doses (WHO)', group: 'N', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'imci-oral-drug-bands', name: 'Home Drug Doses by Weight or Age for Children 2-59 Months (WHO IMCI)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'imci-prereferral-injectables', name: 'Pre-Referral Injections and Rectal Diazepam for Children 2-59 Months (WHO IMCI)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'visceral-leishmaniasis-2026', name: 'Kala-Azar and PKDL Treatment by Region (WHO 2026)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'newborn-temperature-who', name: 'Newborn Temperature: Cold Stress and Hypothermia Grades (WHO)', group: 'N', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'newborn-hypoglycemia-who', name: 'Low Blood Sugar in a Newborn: WHO Thresholds and Treatment', group: 'N', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'cutaneous-leishmaniasis-americas', name: 'Cutaneous Leishmaniasis in the Americas: Local or Systemic Treatment? (PAHO 2022)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'chagas-stage-treatment', name: 'Chagas Disease: Stage, Whether to Treat, and Benznidazole or Nifurtimox Dose', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'infant-arv-prophylaxis', name: 'Infant HIV Prophylaxis: Risk Group and Nevirapine Dose (WHO Dec 2025, dosing May 2026)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'who-pediatric-arv-dose', name: 'Pediatric ARV Doses by Weight (WHO May 2026, corrigendum June 2026)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // field-health batch (spec-v1540).
  { id: 'arpraziquantel-dose', name: 'Arpraziquantel for Preschool Children With Schistosomiasis (Tablets by Weight)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // spec-v1550: field-health (spec-v1540).
  { id: 'vitamin-a-dose-child', name: 'Vitamin A Dose for a Child: Routine, Diarrhea, Measles or Eye Signs (WHO)', group: 'N', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'deworming-dose-who', name: 'Deworming Dose and Frequency (WHO Preventive Chemotherapy)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'foodborne-trematode-treatment', name: 'Liver and Lung Fluke Treatment Dose (WHO Foodborne Trematodes)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'aware-child-oral-dose', name: 'Antibiotic Dose for a Child by Weight (WHO AWaRe)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // spec-v1553, spec-v1558, spec-v1562, spec-v1563: field-health (spec-v1540).
  { id: 'mgso4-im-regimen', name: 'Magnesium Sulfate IM Regimen and Next-Dose Check (WHO)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'who-tb-fdc-dose', name: 'First-Line TB Tablets by Weight: Child Dispersible and Adult FDCs (WHO)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'pc-dose-pole', name: 'Mass Treatment Dose by Height or Age: Praziquantel, Ivermectin, Albendazole, Mebendazole, DEC (WHO)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'dengue-fluid-plan', name: 'Dengue IV Fluids: The Rate Ladder by Group and Weight (WHO)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // spec-v1558: field-health (spec-v1540).
  { id: 'labor-care-guide-alert', name: 'WHO Labour Care Guide: Which Observations Need an Alert?', group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'pph-who-2025', name: 'Postpartum Hemorrhage: WHO 2025 Criteria and Tranexamic Acid', group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // spec-v1555 and spec-v1557: field-health (spec-v1540).
  { id: 'wbct20', name: '20-Minute Whole Blood Clotting Test (20WBCT) After Snakebite (WHO)', group: 'I', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'who-rabies-pep', name: 'Rabies Post-Exposure Prophylaxis: WHO Categories and Schedules (2018)', group: 'J', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // spec-v1560: field-health (spec-v1540).
  { id: 'cholera-rehydration', name: 'Cholera Rehydration: Dehydration, Fluids and Antibiotic (GTFCC 2024)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // spec-v1546: field-health (spec-v1540).
  { id: 'imci-ors-plan', name: 'ORS Plans A, B and C: Fluid for a Child With Diarrhea (WHO IMCI)', group: 'F', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  // spec-v1551: field-health (spec-v1540).
  { id: 'malaria-pregnancy-treatment', name: 'Which Malaria Treatment in Pregnancy? (WHO 2026)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rectal-artesunate-prereferral', name: 'Rectal Artesunate Before Referral, Children Under 6 (WHO)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'severe-malaria-injectable', name: 'Severe Malaria Injectable Dose: Artesunate, Artemether, Quinine (WHO 2026)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'act-weight-band-dose', name: 'Malaria Treatment Dose by Weight: ACTs (WHO 2026)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1548: field-health (spec-v1540).
  { id: 'wasting-classify', name: 'Acute Malnutrition by MUAC, WHZ and Edema, 6 to 59 Months (WHO 2023)', group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'who-growth-zscore',      name: 'WHO Growth z-Score (0-5 yr)',                      group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mid-parental-height',    name: 'Mid-Parental Target Height',                       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'corrected-age',          name: 'Corrected Gestational Age',                        group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v173 (first feature spec of the spec-v172 Long-Term Care & Geriatric
  // Assessment program): cognition / dementia-staging instruments for the LTC
  // surface. views/group-v173.js, lib/ltcga-v173.js (RV173). v173 ships the
  // three whose exact item-level scoring was re-fetched and cross-verified
  // against >= 2 independent sources (spec-v97); the remaining two proposed
  // tiles (gpcog, iqcode-short) are deferred pending verbatim sourcing (see
  // docs/spec-v173.md §4). fast-dementia was sourced and shipped as spec-v294
  // (lib/fast-dementia-v294.js, RV294); global-deterioration-scale as spec-v295
  // (lib/gds-v295.js, RV295).
  { id: 'bims',                   name: 'BIMS (Brief Interview for Mental Status, MDS 3.0)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ad8',                    name: 'AD8 Dementia Screening Interview (informant)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sixcit',                 name: '6CIT (Six-item Cognitive Impairment Test)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rudas',                  name: 'RUDAS (Rowland Universal Dementia Assessment Scale)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'amts',                   name: 'AMTS (Abbreviated Mental Test Score)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cdr-sob',                name: 'CDR Sum of Boxes (dementia staging)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fast-dementia',          name: 'FAST (Functional Assessment Staging Tool, dementia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'global-deterioration-scale', name: 'Global Deterioration Scale (Reisberg GDS, dementia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v174 (second feature spec of the spec-v172 LTC-GA program): behavioral
  // symptoms of dementia & observational delirium / mood screens for the LTC
  // surface. views/group-v174.js, lib/ltcga-v174.js (RV174). All five proposed
  // tiles ship; each item value, per-item range, and band was re-fetched and
  // cross-verified against >= 2 independent sources (spec-v97); the draft ABS
  // per-item range was corrected 0-4 -> 0-3 by that verification.
  { id: 'nu-desc',                name: 'Nu-DESC (Nursing Delirium Screening Scale)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'doss',                   name: 'DOSS (Delirium Observation Screening Scale)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cornell-csdd',           name: 'Cornell Scale for Depression in Dementia',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'interrai-abs',           name: 'interRAI Aggressive Behavior Scale (ABS)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cmai',                   name: 'Cohen-Mansfield Agitation Inventory (CMAI)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v175 (third feature spec of the spec-v172 LTC-GA program, cluster
  // §3.3): observational pain-assessment instruments for the cognitively
  // impaired / nonverbal elder. views/group-v175.js, lib/ltcga-v175.js (RV175).
  // All three proposed tiles ship; each item list, per-item range, and band was
  // re-fetched and cross-verified against >= 2 independent sources (spec-v97).
  { id: 'abbey-pain',             name: 'Abbey Pain Scale',                                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cnpi',                   name: 'CNPI (Checklist of Nonverbal Pain Indicators)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'doloplus-2',             name: 'DOLOPLUS-2 (behavioral pain assessment)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v176 (fourth feature spec of the spec-v172 LTC-GA program, cluster
  // §3.4): falls-risk, balance & gait instruments - the performance-based
  // battery and CDC STEADI algorithm the inpatient morse-falls / hendrich-ii
  // screens do not cover. views/group-v176.js, lib/ltcga-v176.js (RV176). Every
  // norm, band, and cut-point re-fetched and cross-verified against >= 2 sources
  // (spec-v97). chair-stand-30s, four-stage-balance, steadi-algorithm are Class B
  // (CDC STEADI -> citation-staleness rows). gait-speed is Group E (returns m/s).
  { id: 'stratify',               name: 'STRATIFY (inpatient falls-risk tool)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chair-stand-30s',        name: '30-Second Chair Stand (CDC STEADI)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'four-stage-balance',     name: '4-Stage Balance Test (CDC STEADI)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'functional-reach',       name: 'Functional Reach Test',                             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gait-speed',             name: 'Gait Speed (4-meter / habitual, m/s)',              group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'steadi-algorithm',       name: 'CDC STEADI Fall-Risk Screening Algorithm',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v177 (fifth feature spec of the spec-v172 LTC-GA program, cluster
  // §3.5): frailty & sarcopenia case-finders. views/group-v177.js,
  // lib/ltcga-v177.js (RV177). Ships 4 of 7; clinical-frailty-scale (Rockwood
  // CFS licensing), groningen-frailty-indicator, and edmonton-frail-scale (exact
  // per-item scoring not byte-verifiable at implementation) are deferred on
  // licensing / sourcing grounds (spec-v97). All 4 Class A.
  { id: 'sarc-f',                 name: 'SARC-F (sarcopenia screen)',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sarc-calf',              name: 'SARC-CalF (SARC-F + calf circumference)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'prisma-7',               name: 'PRISMA-7 (frailty case-finder)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sof-frailty-index',      name: 'SOF Frailty Index',                                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v178 (sixth feature spec of the spec-v172 LTC-GA program, cluster
  // §3.6): geriatric-nutrition & dysphagia instruments. views/group-v178.js,
  // lib/ltcga-v178.js (RV178). gnri/pni-onodera/conut are lab-based formulas
  // (Group E); snaq/eat-10/determine are bounded sums (Group G). Every
  // coefficient, cut-point, and band re-fetched and cross-verified against >= 2
  // sources (spec-v97); the DETERMINE weights are verbatim from the ACL/NSI form.
  { id: 'gnri',                   name: 'GNRI (Geriatric Nutritional Risk Index)',           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pni-onodera',            name: 'Onodera Prognostic Nutritional Index (PNI)',        group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'conut',                  name: 'CONUT (Controlling Nutritional Status score)',      group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'snaq',                   name: 'SNAQ (Simplified Nutritional Appetite Questionnaire)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eat-10',                 name: 'EAT-10 (Eating Assessment Tool, dysphagia screen)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'determine',              name: 'DETERMINE Nutritional Health Checklist',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v179 (seventh feature spec of the spec-v172 LTC-GA program, cluster
  // §3.7): geriatric-pharmacotherapy / polypharmacy-burden quantifiers.
  // views/group-v179.js, lib/ltcga-v179.js (RV179). Per the spec-v100 §2
  // clarification, these consume the clinician's per-level counts / per-drug doses
  // and do NOT embed a drug database. Ships 3 of 4; medication-regimen-complexity
  // (MRCI) is deferred (65-item weight tables not byte-verifiable, spec-v97). DBI
  // is Group E (returns a value); ACB/ARS are Group G. All Class A.
  { id: 'anticholinergic-burden', name: 'ACB (Anticholinergic Cognitive Burden)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'anticholinergic-risk-scale', name: 'ARS (Anticholinergic Risk Scale)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'drug-burden-index',      name: 'Drug Burden Index (DBI)',                           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v182 (closing feature spec of the spec-v172 LTC-GA program, cluster
  // §3.10): continence-severity, caregiver-strain & advanced-wound instruments.
  // views/group-v182.js, lib/ltcga-v182.js (RV182). sandvik-incontinence is a
  // frequency×amount product (Group E); the rest are bounded sums (Group G).
  // Ships 5 of 6; waterlow deferred (detailed weighted card with edition drift,
  // not byte-verifiable, spec-v97). All Class A.
  { id: 'sandvik-incontinence',   name: 'Sandvik Severity Index (urinary incontinence)',     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iciq-ui-sf',             name: 'ICIQ-UI Short Form (urinary incontinence)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'modified-caregiver-strain-index', name: 'Modified Caregiver Strain Index (MCSI)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'caregiver-strain-index', name: 'Caregiver Strain Index (CSI)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bwat',                   name: 'Bates-Jensen Wound Assessment Tool (BWAT)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v181 (LTC-GA cluster §3.9): long-term-care infection surveillance &
  // antimicrobial stewardship. views/group-v181.js, lib/ltcga-v181.js (RV181).
  // Both are categorical site-branched criteria-logic determinations (no numeric
  // score). Both Class A: the Stone 2012 and Loeb 2001 citations are journal
  // references ("Infect Control Hosp Epidemiol") and name no acronym in
  // check-citations ISSUER_PATTERN (CDC/IDSA/ATS/etc.; SHEA is not in it), so
  // no docs/citation-staleness.md row is required (confirmed at build time per
  // spec-v92/v94, same as the EULAR/ACR spelled-out lesson).
  { id: 'mcgeer-criteria',        name: 'Revised McGeer surveillance definitions (LTC infection)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'loeb-minimum-criteria',  name: 'Loeb minimum criteria (initiating antibiotics in LTC)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v180 (LTC-GA cluster 3.8): older-adult mortality & LTC-prognosis
  // instruments. views/group-v180.js, lib/ltcga-v180.js (RV180). Ships 2 of 7:
  // lee-mortality-index (a 0-26 weighted point sum -> validation-cohort 4-year
  // mortality bands, a point-table lookup with no exponentiation) and chess-scale
  // (interRAI CHESS, a 0-5 health-instability score). The other five
  // (schonberg-index, walter-index, suemoto-index, mitchell-mri, adept) are
  // deferred on the spec-v97 >= 2-source bar (band-% mappings single-sourced /
  // weights image-locked). Both Class A: Lee cites JAMA 2006 and CHESS cites
  // Hirdes 2003 (J Am Geriatr Soc), journal formulas naming no acronym in
  // check-citations ISSUER_PATTERN, so no docs/citation-staleness.md row is
  // required. Both are prognostic estimates framed as decision support, not a
  // prediction of an individual's death (spec-v11 5.3).
  { id: 'lee-mortality-index',    name: 'Lee 4-Year Mortality Index (older adults)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chess-scale',            name: 'CHESS Scale (interRAI health instability)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },

  // spec-v6 §3.3: lab result interpreter. Patient-decoder category.
  { id: 'lab-interpret',       name: 'Lab Result Interpreter',                           group: 'C', audiences: ['patients', 'clinicians', 'educators'], clinical: true },

  // spec-v52 §3.2 + §4: prior-auth packet linter. First tile with the
  // new document-linter shape (the existing 254 default to numeric).
  // Group 'P' is the new top-level "Revenue cycle & utilization" group
  // introduced for revenue-cycle / utilization-management tiles. Wave
  // 52-1b ships the dropzone + SHA-256 audit-trail stub; the 60-rule
  // core ruleset, the PDF/DOCX parsers, and the DOCX report follow in
  // subsequent waves.
  { id: 'pa-lint',                name: 'Prior-Auth Packet Linter',                         group: 'P', audiences: ['billers', 'case-managers'], clinical: false, shape: 'document-linter' },
  // spec-v55: bedside hematology, renal/acid-base, and oxygenation math (13 tiles).
  { id: 'anc',                 name: 'Absolute Neutrophil Count (ANC) + neutropenia grade', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'retic-index',         name: 'Reticulocyte Production Index (corrected retic)',  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tsat',                name: 'Transferrin Saturation (TSAT) + iron-studies interpreter', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cci-platelet',        name: 'Corrected Count Increment (platelet refractoriness)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ldl-calc',            name: 'Calculated LDL (Friedewald + NIH)',                group: 'E', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'eag-a1c',             name: 'Estimated Average Glucose from A1c (eAG)',         group: 'E', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'gmi', name: 'Glucose Management Indicator (GMI) from CGM', group: 'E', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'cgm-time-in-range', name: 'CGM Time in Range Targets (International Consensus)', group: 'E', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'glycemia-risk-index', name: 'Glycemia Risk Index (GRI) from CGM', group: 'E', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'cao2-do2',            name: 'Arterial O2 Content (CaO2) + O2 Delivery (DO2)',   group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'oxygenation-index',   name: 'Oxygenation Index (OI) + Oxygen Saturation Index (OSI)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'driving-pressure',    name: 'Driving Pressure + static/dynamic compliance',     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v87 §2: critical-care physiology - PA-catheter resistance suite,
  // mechanical power of ventilation, Bohr-Enghoff dead-space fraction.
  // views/group-v13.js, lib/hemodynamics-v87.js.
  { id: 'hemodynamic-suite',   name: 'Hemodynamics: Cardiac Index, Stroke Volume, SVR/PVR Suite', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mechanical-power',    name: 'Mechanical Power of Ventilation (Gattinoni)',      group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dead-space',          name: 'Physiologic Dead-Space Fraction (Bohr-Enghoff Vd/Vt)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v65 §2.2-2.3: gas-exchange ventilation target and cerebral perfusion pressure.
  { id: 'minute-ventilation',  name: 'Minute Ventilation + Target-PaCO2 Rate',           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cerebral-perfusion-pressure', name: 'Cerebral Perfusion Pressure (CPP = MAP - ICP)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ttkg',                name: 'Transtubular Potassium Gradient (TTKG)',           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'urine-anion-gap',     name: 'Urine Anion Gap (non-gap acidosis)',               group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rta-type',             name: 'Renal Tubular Acidosis Typing (1, 2, 4)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acid-base-deficit',   name: 'Bicarbonate Deficit + Sodium Deficit',             group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'schwartz-egfr',       name: 'Bedside Schwartz eGFR (pediatric)',                group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v56: weight-based dosing, infusion titration, and bedside toxicology (13 tiles).
  { id: 'heparin-nomogram',     name: 'Weight-based heparin infusion nomogram',           group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v133 (Wave 6): warfarin start-up beside heparin-nomogram -- the IWPC
  // and Gage pharmacogenetic maintenance-dose models and the Kovacs 10 mg /
  // Crowther 5 mg initiation nomograms. lib/warfarin-v133.js, views/group-v133.js
  // (RV133). All four coefficient blocks / nomogram tables re-fetched and
  // cross-verified against the primary source (spec-v97 discipline).
  { id: 'warfarin-iwpc',        name: 'IWPC pharmacogenetic warfarin dose',               group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'warfarin-gage',        name: 'Gage pharmacogenomic warfarin dose',               group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'warfarin-init-10mg',   name: 'Warfarin 10 mg initiation nomogram (Kovacs)',      group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'warfarin-init-5mg',    name: 'Warfarin 5 mg initiation nomogram (Crowther)',     group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vanc-auc',             name: 'Vancomycin AUC24/MIC (first-order, two-level)',    group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vanc-initial-dose', name: 'Vancomycin First Dose and Starting Regimen', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vanc-hd-dose', name: 'Vancomycin Dosing in Intermittent Hemodialysis', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vanc-continuous-infusion', name: 'Vancomycin Continuous Infusion Rate', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aminoglycoside',       name: 'Extended-interval aminoglycoside (Hartford)',      group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acetaminophen-nomogram', name: 'Acetaminophen (Rumack-Matthew) nomogram',        group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'digoxin',              name: 'Digoxin maintenance dose + level interpretation',  group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'local-anesthetic-max', name: 'Local anesthetic maximum dose',                    group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mgso4-preeclampsia',   name: 'Magnesium sulfate (preeclampsia / eclampsia)',     group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pca-pump',             name: 'PCA pump settings + hourly-maximum guardrail',     group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sugammadex',           name: 'Sugammadex reversal dose',                         group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ketamine-propofol',    name: 'Procedural sedation dosing (ketamine/propofol)',   group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'peds-fluid-deficit',   name: 'Pediatric dehydration deficit + maintenance',      group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'peds-resus',           name: 'Pediatric resuscitation bolus',                    group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'conc-percent',         name: 'Concentration / percent / ratio converter',        group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v88 §2.2: AUC-based carboplatin dose (Calvert 1989) with the FDA
  // estimated-GFR cap. views/group-v14.js, lib/metabolic-onc-v88.js.
  { id: 'calvert-carboplatin',  name: 'Carboplatin Dose (Calvert formula + FDA GFR cap)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v57: brief screeners, decision rules, and triage scores (14 tiles).
  { id: 'phq2-gad2',            name: 'PHQ-2 / GAD-2 ultra-brief screeners',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'audit-full',           name: 'AUDIT (10-item alcohol use screen)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dast10',               name: 'DAST-10 Drug Abuse Screening Test',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gds15',                name: 'Geriatric Depression Scale (GDS-15)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ottawa-knee',          name: 'Ottawa Knee Rule',                                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nexus-chest',          name: 'NEXUS Chest (blunt chest-trauma imaging)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'canadian-syncope',     name: 'Canadian Syncope Risk Score',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'edacs',                name: 'EDACS chest-pain score (+ EDACS-ADP)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 't-macs', name: 'T-MACS (Troponin-only Manchester ACS Decision Aid)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'years-pe',             name: 'YEARS algorithm for pulmonary embolism',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'feverpain',            name: 'FeverPAIN score (strep pharyngitis)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'stone-score',          name: 'STONE score (ureteral stone)',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iss-rts',              name: 'Injury Severity Score + Revised Trauma Score',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sipa',                 name: 'Shock Index, Pediatric Age-Adjusted (SIPA)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v58: neonatal, maternal, and pediatric/adult ICU bedside scores (12 tiles).
  { id: 'ballard',              name: 'New Ballard Score (gestational age)',              group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'finnegan',             name: 'Finnegan Neonatal Abstinence Score (NAS)',         group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'silverman-andersen',   name: 'Silverman-Andersen respiratory severity',          group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'downes',               name: 'Downes score (neonatal respiratory distress)',     group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bhutani-bilirubin',    name: 'Bhutani bilirubin nomogram + AAP phototherapy',    group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'qbl-pph',              name: 'Quantitative blood loss + PPH risk',               group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pelod2',               name: 'PELOD-2 (pediatric organ dysfunction)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'psofa',                name: 'Pediatric SOFA (pSOFA)',                           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'phoenix-sepsis',       name: 'Phoenix Sepsis Score (pediatric)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'burch-wartofsky',      name: 'Burch-Wartofsky point scale (thyroid storm)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ariscat',              name: 'ARISCAT postoperative pulmonary risk',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'apache2',              name: 'APACHE II (ICU mortality estimate)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'braden-q',             name: 'Braden Q (pediatric pressure-injury risk)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v61 §3: 12 bedside medication-safety, electrolyte/fluid, and OB/peds tiles.
  { id: 'urine-output',         name: 'Urine output rate + KDIGO oliguria flag',          group: 'E', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'gir',                  name: 'Glucose Infusion Rate (GIR, mg/kg/min)',                group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ebv-mabl',             name: 'Estimated blood volume + max allowable blood loss', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'corrected-phenytoin',  name: 'Albumin-corrected phenytoin (Sheiner-Tozer)',      group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'valproate-albumin-normalized', name: 'Valproate Level Normalized for Low Albumin (Hermida-Tutor)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'potassium-deficit',    name: 'Potassium deficit + replacement guidance',         group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'magnesium-replacement', name: 'Magnesium repletion estimate',                    group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'calcium-replacement',  name: 'Calcium replacement (gluconate / chloride + elemental Ca)', group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rhig-dose',            name: 'Rh immune globulin dose (fetomaternal hemorrhage)', group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'peds-transfusion-volume', name: 'Pediatric / neonatal PRBC transfusion volume',  group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'iv-osmolarity',        name: 'IV / PN osmolarity + central-line flag',           group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'burn-uop-target',      name: 'Burn-resuscitation urine-output target',           group: 'E', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'fluid-balance',        name: 'Shift net fluid balance (I&O)',                     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'carb-insulin-bolus',   name: 'Carb-counting mealtime insulin bolus',             group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v62 §3 Part B (wave 1): OB/L&D & neonatal bedside math.
  { id: 'neonatal-feeding-volume', name: 'Neonatal Feeding Volume (mL/kg/day)',          group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'oxytocin-titration',   name: 'Oxytocin mU/min <-> mL/hr',                        group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v62 §3.3 Part B (wave 2): AAP-2022 neonatal phototherapy threshold.
  { id: 'neo-phototherapy',     name: 'Neonatal Phototherapy Threshold (AAP 2022)',      group: 'N', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v185: eight gap-filling cardiac/echo hemodynamics, anticoagulation,
  // metabolic, and dosing-weight calculators. lib/gaps-v185.js, views/group-v185.js (RV185).
  { id: 'fick-cardiac-output',  name: 'Cardiac Output by the Fick Principle',             group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gorlin',               name: 'Gorlin Valve-Area Equation',                       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hakki-valve-area', name: 'Hakki Valve Area (Simplified Gorlin)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'qp-qs',                name: 'Qp/Qs Pulmonary-to-Systemic Flow Ratio',           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lvot-stroke-volume',   name: 'Doppler Stroke Volume & CO (LVOT-VTI)',            group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vte-bleed',            name: 'VTE-BLEED Bleeding Risk (on anticoagulation)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'matsuda-index',        name: 'Matsuda Insulin Sensitivity Index (OGTT)',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rosendaal-ttr',        name: 'Time in Therapeutic Range (Rosendaal)',            group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lean-body-weight',     name: 'Lean Body Weight (Janmahasatian)',                 group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v186: six advanced specialty computations (radiation oncology, valve
  // regurgitation, LV mechanics, diffusing capacity, exercise physiology, EBM
  // statistics). lib/specialtymath-v186.js, views/group-v186.js (RV186).
  { id: 'bed-eqd2',             name: 'Radiotherapy BED & EQD2 (linear-quadratic)',       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pisa-eroa',            name: 'PISA Regurgitant Orifice & Volume (EROA)',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lv-wall-stress',       name: 'LV Meridional Wall Stress (Laplace)',              group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dlco-correction',      name: 'Hemoglobin-Corrected DLCO & KCO',                  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vo2max-exercise',      name: 'Estimated VO₂max & METs (Bruce / Cooper)',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'proportion-ci',        name: 'Confidence Interval for a Proportion (Wilson)',    group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v187: five solid-tumor staging / response / inflammation-prognosis
  // instruments (Subspecialty Oncology & Hematology Staging program, first spec).
  // lib/onc-staging-v187.js, views/group-v187.js (RV187).
  { id: 'bclc-hcc',             name: 'BCLC Stage (hepatocellular carcinoma)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'imdc-rcc',             name: 'IMDC (Heng) Metastatic RCC Risk',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mskcc-rcc',            name: 'MSKCC (Motzer) Metastatic RCC Risk',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'recist',               name: 'RECIST 1.1 Tumor Response',                        group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'glasgow-prognostic-score', name: 'Modified Glasgow Prognostic Score (mGPS)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v188: five leukemia / lymphoma staging and prognostic instruments
  // (Subspecialty Oncology & Hematology Staging program, second spec).
  // lib/heme-staging-v188.js, views/group-v188.js (RV188).
  { id: 'binet-cll',            name: 'Binet Staging (CLL)',                              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rai-cll',              name: 'Rai Staging (CLL)',                                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ann-arbor',           name: 'Ann Arbor / Lugano Lymphoma Staging',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'flipi-2',              name: 'FLIPI-2 (Follicular Lymphoma Prognostic Index 2)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hasford-cml',          name: 'Hasford (Euro) Score for CML',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v189: four heme / rheum / anticoagulation / comorbidity instruments
  // (Subspecialty Oncology & Hematology Staging program, closing spec; BVAS v3
  // deferred). lib/heme-risk-v189.js, views/group-v189.js (RV189).
  { id: 'msmart',               name: 'mSMART Myeloma Risk Stratification',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'impede-vte',           name: 'IMPEDE VTE Score (Myeloma)',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'same-tt2r2',           name: 'SAMe-TT2R2 (VKA Anticoagulation Control)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'elixhauser',           name: 'Elixhauser Comorbidity Index (van Walraven)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v190: four hepatology / GI instruments. lib/hepgi-v190.js,
  // views/group-v190.js (RV190). PALBI grade, MELD-Na, Clichy criteria, Rome IV IBS.
  { id: 'palbi',                name: 'PALBI (Platelet-Albumin-Bilirubin) Grade',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'meld-na',              name: 'MELD-Na (Sodium-Augmented MELD)',                  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ukeld', name: 'UKELD (UK End-Stage Liver Disease Score)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'clichy',               name: 'Clichy Criteria for Acute Liver Failure',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rome-iv-ibs',          name: 'Rome IV Criteria for Irritable Bowel Syndrome',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v191: four dermatology / urology severity & staging instruments.
  // lib/dermuro-v191.js, views/group-v191.js (RV191).
  { id: 'scorten',              name: 'SCORTEN (Toxic Epidermal Necrolysis Severity)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'melanoma-t-stage',     name: 'AJCC 8th-Edition Melanoma T Category',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pi-rads',              name: 'PI-RADS v2.1 (Prostate MRI Assessment)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'guys-stone-score',     name: 'Guy’s Stone Score (PCNL Complexity)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v192: four screening / bedside-risk instruments (GWTG-HF deferred).
  // lib/risk-v192.js, views/group-v192.js (RV192).
  { id: 'findrisc',             name: 'FINDRISC (Finnish Diabetes Risk Score)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'grobman-vbac',         name: 'VBAC Success Calculator (Grobman, race-free 2021)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'marburg-heart-score',  name: 'Marburg Heart Score (CAD in Primary-Care Chest Pain)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'adhere-hf',            name: 'ADHERE In-Hospital Heart-Failure Mortality',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v193: five acute-coronary / primary-PCI / cardiogenic-shock risk
  // instruments (Advanced Specialist Quantitation program, first spec).
  // lib/acs-v193.js, views/group-v193.js (RV193).
  { id: 'crusade',              name: 'CRUSADE Major-Bleeding Risk (NSTEMI)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'scai-shock',           name: 'SCAI SHOCK Cardiogenic-Shock Stage',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'zwolle-pci',           name: 'Zwolle Primary-PCI Risk Score',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'timi-risk-index',      name: 'TIMI Risk Index',                                  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cadillac-risk',        name: 'CADILLAC Risk Score (post-PCI mortality)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v194: four invasive- / echocardiographic-hemodynamics instruments.
  // lib/hemo-v194.js, views/group-v194.js (RV194).
  { id: 'papi',                 name: 'Pulmonary Artery Pulsatility Index (PAPi)',        group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'transpulmonary-gradient', name: 'Transpulmonary & Diastolic Pressure Gradient', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tei-index',            name: 'Tei Myocardial Performance Index (MPI)',           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'shunt-fraction',       name: 'Pulmonary Shunt Fraction (Qs/Qt)',                 group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v195: four gas-exchange / ventilation-efficiency instruments.
  // lib/vent-v195.js, views/group-v195.js (RV195).
  { id: 'nasal-o2-fio2',        name: 'Nasal Oxygen FiO2 Estimate', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ng-tube-length', name: 'NG Tube Insertion Length (Corrected NEX)', group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sf-ratio',             name: 'SpO₂/FiO₂ (S/F) Ratio with estimated P/F',         group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ventilatory-ratio',    name: 'Ventilatory Ratio (VR)',                           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ventilation-index',    name: 'Ventilation Index (VI)',                           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v196: five chronic-liver-disease prognostic instruments.
  // lib/liver-v196.js, views/group-v196.js (RV196).
  { id: 'abic-score',           name: 'ABIC Score (Alcoholic Hepatitis)',                 group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'globe-score',          name: 'GLOBE Score (PBC Transplant-Free Survival)',       group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'uk-pbc-risk',          name: 'UK-PBC Risk Score',                                group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'page-b',               name: 'PAGE-B Score (HCC Risk in Chronic Hepatitis B)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mayo-psc-risk',        name: 'Revised Mayo PSC Natural-History Model',           group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v197: five thyroid-homeostasis / β-cell-function instruments.
  // lib/endo-quant-v197.js, views/group-v197.js (RV197).
  { id: 'spina-gt',             name: 'SPINA-GT (Thyroid Secretory Capacity)',            group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'spina-gd',             name: 'SPINA-GD (Peripheral Deiodinase Activity)',        group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'jostel-tsh-index',     name: 'Jostel’s TSH Index (TSHI / sTSHI)',                group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'homa-beta',            name: 'HOMA-B (Steady-State β-Cell Function)',            group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'oral-disposition-index', name: 'Oral Disposition Index (DIo)',                   group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v198: five cross-specialty prognostic / diagnostic instruments
  // (Advanced Specialist Quantitation program, closing spec).
  // lib/subspecialty-v198.js, views/group-v198.js (RV198).
  { id: 'cns-ipi',              name: 'CNS International Prognostic Index (CNS-IPI)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'isth-bat',             name: 'ISTH Bleeding Assessment Tool (ISTH-BAT)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'virsta',               name: 'VIRSTA Score (IE Risk in S. aureus Bacteremia)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'select-pse',           name: 'SeLECT Score (Late Post-Stroke Epilepsy)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'figo-gtn',             name: 'WHO/FIGO Prognostic Score (GTN)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v199: four myeloid-neoplasm & transplant prognostic instruments
  // (Deep Subspecialty Quantitation program, opening spec). The proposed fifth
  // tile (ELTS) was dropped at implementation: the spec-v85 §6.2 collision
  // re-check found ELTS is already computed by the live `sokal-cml` tile
  // (lib/hemonc-v94.js sokalCml), so a standalone tile would duplicate it.
  // lib/myeloid-prognosis-v199.js, views/group-v199.js (RV199).
  { id: 'mipss70',              name: 'MIPSS70 (Primary Myelofibrosis, Transplant-Age)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'gipss',                name: 'GIPSS (Genetically Inspired Prognostic Score, PMF)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mysec-pm',             name: 'MYSEC-PM (Secondary Myelofibrosis Survival)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hct-ci',               name: 'HCT-CI (Transplant Comorbidity Index, Sorror)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v200: four critical-care severity, organ-dysfunction & acid-base
  // instruments (Deep Subspecialty Quantitation program). The proposed fifth
  // tile (vasoactive-inotropic-score / VIS) was dropped at implementation: VIS
  // is already computed by the live `vis` tile (lib/clinical-v4.js, spec-v13),
  // so a standalone tile would duplicate it. lib/critcare-severity-v200.js,
  // views/group-v200.js (RV200).
  { id: 'oasis',                name: 'OASIS (Oxford Acute Severity of Illness Score)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lods',                 name: 'LODS (Logistic Organ Dysfunction System)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'delta-gap',            name: 'Delta Gap / Delta Ratio (Acid-Base)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'apps-ards',            name: 'APPS Score (Age, PaO₂/FiO₂, Plateau in ARDS)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v201: five hepatology & upper-GI-bleeding prognostic instruments (Deep
  // Subspecialty Quantitation program). lib/hepatology-gibleed-v201.js,
  // views/group-v201.js (RV201). Shipped one tile at a time.
  { id: 'glasgow-blatchford',   name: 'Glasgow-Blatchford Score (Upper GI Bleed)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'clif-c-ad',            name: 'CLIF-C AD (Acute Decompensation, pre-ACLF)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hepamet-fibrosis',     name: 'Hepamet Fibrosis Score (NAFLD Advanced Fibrosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'clip-hcc',             name: 'CLIP Score (Cancer of the Liver Italian Program)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'agile-3plus',          name: 'Agile 3+ (FibroScan Advanced Fibrosis Probability)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v202: cardiovascular & heart-failure risk / survival engines (Deep
  // Subspecialty Quantitation program). lib/cvrisk-engines-v202.js,
  // views/group-v202.js (RV202). Shipped one tile at a time.
  { id: 'mecki',                name: 'MECKI Score (CPET-anchored HF Prognosis)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v203: perioperative, fracture, cerebrovascular & frailty risk (Deep
  // Subspecialty Quantitation program, closing spec). lib/periop-frailty-v203.js,
  // views/group-v203.js (RV203). Shipped one tile at a time.
  { id: 'dasi',                 name: 'Duke Activity Status Index (DASI, Functional Capacity)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'abcd3-i',              name: 'ABCD3-I Score (Early Stroke Risk After TIA)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sort-mortality',       name: 'SORT (Surgical Outcome Risk Tool, 30-day Mortality)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v204: nephrology, fluids & renal-tubular quantitation (Frontline &
  // Bedside Decision Instruments program). lib/nephro-fluids-v204.js,
  // views/group-v204.js (RV204). Shipped one tile at a time.
  { id: 'cccr',                 name: 'Calcium/Creatinine Clearance Ratio (FHH vs PHPT)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'max-allowable-blood-loss', name: 'Maximum Allowable Blood Loss (ABL)',            group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'efw-clearance',        name: 'Electrolyte-Free Water Clearance',                 group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'furst-ratio',          name: 'Furst Ratio (urine/plasma electrolytes, SIADH fluid restriction)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tmp-gfr',              name: 'TmP/GFR (Renal Phosphate Threshold)',              group: 'F', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'urine-calcium-cr',     name: 'Urinary Calcium (Spot Ca/Cr + 24-hour Excretion)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v205: pulmonology, COPD & sleep severity (Frontline & Bedside Decision
  // Instruments program). lib/pulm-copd-v205.js, views/group-v205.js (RV205).
  { id: 'cat-copd',             name: 'COPD Assessment Test (CAT)',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lent-score',           name: 'LENT Score (Malignant Pleural Effusion Prognosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ado-index',            name: 'ADO Index (Age, Dyspnea, Obstruction; COPD)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dose-index',           name: 'DOSE Index (Dyspnea, Obstruction, Smoking, Exacerbations; COPD)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sacs-osa',             name: 'Sleep Apnea Clinical Score (SACS, Flemons)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v206: traumatic brain injury & stroke prognosis (Frontline & Bedside
  // Decision Instruments program). lib/tbi-stroke-v206.js, group-v206 (RV206).
  { id: 'essen-stroke-risk',    name: 'Essen Stroke Risk Score (Recurrent Vascular Events)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rotterdam-ct',         name: 'Rotterdam CT Score (Traumatic Brain Injury)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'marshall-ct',          name: 'Marshall CT Classification (Traumatic Brain Injury)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'func-score',           name: 'FUNC Score (Functional Outcome After ICH)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v207: resuscitation, cardiac-arrest & trauma-death prognosis (Frontline
  // & Bedside Decision Instruments program). lib/resus-trauma-v207.js, RV207.
  { id: 'tor-rule',             name: 'Termination of Resuscitation Rule (BLS / ALS)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rems',                 name: 'REMS (Rapid Emergency Medicine Score)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'cart-score',           name: 'CART Score (Cardiac Arrest Risk Triage)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v1993: the simple model, pinned to the paper's own chart.
  { id: 'crash2-mortality',     name: 'CRASH-2 Prognostic Model (Death After Traumatic Bleeding)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v208: nutrition-status assessment & maternal-neonatal risk (Frontline &
  // Bedside Decision Instruments program). lib/nutrition-maternal-v208.js, RV208.
  { id: 'ponderal-index',       name: 'Neonatal Ponderal Index (Rohrer’s Index)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sflt1-plgf',           name: 'sFlt-1/PlGF Ratio (Preeclampsia Rule-out / Rule-in)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'glim-malnutrition',    name: 'GLIM Criteria (Malnutrition Diagnosis)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sga-nutrition',        name: 'Subjective Global Assessment (SGA, Detsky)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v209: advanced cardiology risk & prognosis (Advanced Prognostic &
  // Risk-Equation Instruments program). lib/cardiology-risk-v209.js, RV209.
  // mecki already live (v202); seattle-hf deferred.
  { id: 'hcm-risk-scd',         name: 'HCM Risk-SCD (5-year Sudden Cardiac Death, HCM)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'charge-af',            name: 'CHARGE-AF (5-year Atrial Fibrillation Risk)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'arvc-risk',            name: 'ARVC Risk Calculator (Ventricular Arrhythmia in ARVC)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'c2hest', name: 'C2HEST Score (Incident Atrial Fibrillation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v210: ischemic-stroke & ICH prognosis (Advanced Prognostic &
  // Risk-Equation Instruments program). lib/stroke-prognosis-v210.js, RV210.
  // func-score already live (v206); iscore deferred.
  { id: 'span-100',             name: 'SPAN-100 Index (Age + NIHSS Stroke Prognosis)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v211: hematology-oncology risk stratification (Advanced Prognostic &
  // Risk-Equation Instruments program). lib/heme-onc-risk-v211.js, RV211. hct-ci
  // already live (v199).
  { id: 'eutos',                name: 'EUTOS Score (CML Prognosis on Imatinib)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'improvedd',            name: 'IMPROVEDD VTE Risk Score (Medical Inpatients)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'compass-cat',          name: 'COMPASS-CAT (Cancer-Associated VTE Risk)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'eln-2022-aml',         name: 'ELN 2022 AML Genetic Risk Classification',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v212: hepatology fibrosis & portal-hypertension prognosis (Advanced
  // Prognostic & Risk-Equation Instruments program). lib/hep-fibrosis-portal-v212.js,
  // RV212. hepamet-fibrosis already live (v201).
  { id: 'king-score',           name: 'King’s Score (Non-Invasive Cirrhosis Marker)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'baveno-vii',           name: 'Baveno VII (Portal Hypertension & Varices Rule-Out)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hvpg', name: 'Hepatic Venous Pressure Gradient (HVPG)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v213: ED disposition & injury/physiology bedside instruments.
  // lib/acute-injury-v213.js, RV213. Each verified absent by direct app.js scan
  // (spec-v85 §6.2); each stratifies / classifies / estimates, none orders.
  { id: 'heart-pathway',        name: 'HEART Pathway (Early Discharge in Chest Pain)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ottawa-heart-failure', name: 'Ottawa Heart Failure Risk Scale (OHFRS)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'light-criteria',       name: 'Light’s Criteria (Pleural Exudate vs Transudate)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'baux-score',           name: 'Baux Score (Burn Mortality Estimate)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'revised-baux',         name: 'Revised Baux Score (Burn Mortality with Inhalation)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v214: cardiology risk scores (AF ablation / progression + ACS severity).
  // lib/cardiology-risk-v214.js, RV214. Each verified absent (spec-v85 §6.2);
  // each stratifies recurrence / progression / complication risk, none orders.
  { id: 'apple-score',          name: 'APPLE Score (AF Recurrence After Ablation)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'caap-af-score',        name: 'CAAP-AF Score (Freedom From AF After Ablation)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'atlas-score',          name: 'ATLAS Score (AF Recurrence After PVI)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hatch-score',          name: 'HATCH Score (AF Progression Risk)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mb-later-score',       name: 'MB-LATER Score (Very-Late AF Recurrence)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'canada-acs-risk-score', name: 'Canada ACS (C-ACS) Risk Score',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'action-icu-score',     name: 'ACTION ICU Score (ICU Complications in NSTEMI)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v215: lipid / device / oncology risk scores. lib/risk-scores-v215.js,
  // RV215. Each verified absent (spec-v85 §6.2); each classifies / stratifies,
  // none orders.
  { id: 'dlcn-fh-score',        name: 'Dutch Lipid Clinic Network Score (Familial Hypercholesterolemia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'simon-broome-fh',      name: 'Simon Broome Criteria (Familial Hypercholesterolemia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'padit-score',          name: 'PADIT Score (Cardiac Device Infection Risk)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'grim-score',           name: 'GRIm-Score (Gustave Roussy Immune Score)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lipi',                 name: 'Lung Immune Prognostic Index (LIPI)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'onkotev-score',        name: 'ONKOTEV Score (Cancer-Associated VTE Risk)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'protecht-score',       name: 'PROTECHT Score (Cancer-Associated VTE Risk)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v216: hematology prognostic scores & staging. lib/heme-prognostic-v216.js,
  // RV216. Each verified absent (spec-v85 §6.2); each stages / stratifies, none orders.
  { id: 'wpss-mds',             name: 'WPSS (WHO Prognostic Scoring System for MDS)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mdacc-cll-index',      name: 'MDACC CLL Prognostic Index',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pit-ptcl',             name: 'PIT (Prognostic Index for PTCL-U)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'prima-pi',             name: 'PRIMA-PI (Follicular Lymphoma Prognostic Index)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'durie-salmon',         name: 'Durie-Salmon Staging (Multiple Myeloma)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lymphocyte-doubling-time', name: 'Lymphocyte Doubling Time (CLL)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'talcott-febrile-neutropenia', name: 'Talcott Rules (Febrile Neutropenia Risk)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v217: stroke & neuro-vascular risk scores. lib/stroke-risk-v217.js,
  // RV217. Each verified absent (spec-v85 §6.2); each stratifies / grades, none orders.
  { id: 'canadian-tia-score',   name: 'Canadian TIA Score (7-Day Stroke Risk)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'astral-score',         name: 'ASTRAL Score (90-Day Stroke Outcome)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'soar-score',           name: 'SOAR Score (Stroke Mortality)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'plan-score',           name: 'PLAN Score (Stroke 30-Day Mortality)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sits-sich',            name: 'SITS-SICH (Symptomatic ICH After Alteplase)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vasograde',            name: 'VASOGRADE (Delayed Cerebral Ischemia After aSAH)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ogilvy-carter',        name: 'Ogilvy-Carter Aneurysm Grading',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v218: ED / trauma / infection decision instruments. lib/ed-decision-v218.js,
  // RV218. Each verified absent (spec-v85 §6.2); each stratifies / classifies, none orders.
  { id: 'faint-score',          name: 'FAINT Score (Older-Adult ED Syncope)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nexus-head-ct',        name: 'NEXUS Head CT Instrument (Adult)',                 group: 'G', audiences: ['clinicians', 'educators', 'field'], clinical: true },
  { id: 'handoc-score',         name: 'HANDOC Score (Echo Need in Strep Bacteremia)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'denova-score',         name: 'DENOVA Score (Echo Need in E. faecalis Bacteremia)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'icm-pji-2018',         name: '2018 ICM Periprosthetic Joint Infection Definition', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mcpherson-pji', name: 'McPherson Staging (Periprosthetic Joint Infection)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'air-score',            name: 'Appendicitis Inflammatory Response (AIR) Score',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'adult-appendicitis-score', name: 'Adult Appendicitis Score (AAS)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v219: metabolic & hepatic indices. lib/metabolic-hepatic-v219.js, RV219.
  // Each verified absent (spec-v85 §6.2); each screens / estimates, none orders.
  { id: 'ada-diabetes-risk-test', name: 'ADA / Bang Diabetes Risk Test',                  group: 'G', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'cambridge-diabetes-risk', name: 'Cambridge Diabetes Risk Score',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lipid-accumulation-product', name: 'Lipid Accumulation Product (LAP)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'visceral-adiposity-index', name: 'Visceral Adiposity Index (VAI)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v270: Cardiometabolic Index (CMI) = (TG/HDL) x (waist/height). lib/adiposity-v270.js,
  // RV270. Joins the VAI/LAP adiposity family. Verified absent (spec-v85 6.2); computes a
  // lab/anthropometric index, no diagnosis or treatment order (spec-v11 5.3). Higher = worse;
  // sex/cohort-specific cut-points (spec-v97).
  { id: 'cmi',                      name: 'Cardiometabolic Index (CMI)',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v272: waist-to-height ratio (WHtR), the 0.5-boundary central-adiposity screen.
  // lib/anthro-v272.js, RV272. Verified absent (spec-v85 6.2); an anthropometric ratio with
  // a source-quoted Ashwell boundary, no diagnosis or treatment order (spec-v11 5.3).
  { id: 'whtr',                     name: 'Waist-to-Height Ratio (WHtR)',                    group: 'G', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'conicity-index',       name: 'Conicity Index (Central Adiposity)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ast-alt-ratio',        name: 'AST/ALT (De Ritis) Ratio',                         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ggt-platelet-ratio',   name: 'GGT-to-Platelet Ratio (GPR)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v220: hepatology prognosis & fibrosis. lib/hepatology-prognosis-v220.js,
  // RV220. Each verified absent (spec-v85 §6.2); each stages / stratifies, none orders.
  { id: 'fips-score',           name: 'FIPS (Freiburg Index of Post-TIPS Survival)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'albi-plt',             name: 'ALBI-PLT Score (Varices Risk)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'damico-cirrhosis-stage', name: 'D’Amico Clinical Stages of Cirrhosis',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'amap-score',           name: 'aMAP Score (Hepatocellular Carcinoma Risk)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'galad-hcc',            name: 'GALAD Score (HCC serum-biomarker probability)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'toronto-hcc-risk',     name: 'Toronto HCC Risk Index (THRI)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'transfusion-threshold', name: 'Transfusion threshold (AABB 2023 restrictive)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nacseld-aclf',         name: 'NACSELD Acute-on-Chronic Liver Failure',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fibroq',               name: 'FibroQ (Liver Fibrosis Index)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v221: pulmonary & critical-care risk scores. lib/pulmonary-risk-v221.js,
  // RV221. Each verified absent (spec-v85 §6.2); each stratifies / estimates, none orders.
  { id: 'simplified-revised-geneva', name: 'Simplified Revised Geneva Score (PE)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'scap-score',           name: 'SCAP Score (Severe Community-Acquired Pneumonia)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'corb-score',           name: 'CORB Score (Severe Pneumonia)',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'resp-score',           name: 'RESP Score (Respiratory ECMO Survival)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ild-gap',              name: 'ILD-GAP Index (Interstitial Lung Disease Mortality)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'du-bois-ipf',          name: 'du Bois IPF 1-Year Mortality Score',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pneumothorax-volume',  name: 'Pneumothorax Size (Collins Method)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v222: rheumatology classification & activity. lib/rheum-classification-v222.js,
  // RV222. Each verified absent (spec-v85 §6.2); each classifies / scores activity, none orders.
  { id: 'iim-eular-acr-2017',   name: '2017 EULAR/ACR Myositis Classification',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pmr-eular-acr-2012',   name: '2012 EULAR/ACR Polymyalgia Rheumatica Criteria',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bohan-peter',          name: 'Bohan & Peter Criteria (Polymyositis/Dermatomyositis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acr-eular-2013-systemic-sclerosis', name: '2013 ACR/EULAR Systemic Sclerosis Criteria', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mrss-modified-rodnan-skin-score', name: 'Modified Rodnan Skin Score (mRSS)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'acr-eular-2016-sjogren', name: '2016 ACR/EULAR Sjögren Criteria',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'esspri',               name: 'ESSPRI (Sjögren Patient-Reported Index)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v223: dermatology activity, staging & screening. lib/dermatology-v223.js,
  // RV223. Each verified absent (spec-v85 §6.2); each scores / classifies / screens, none orders.
  { id: 'uas7',                 name: 'UAS7 (Urticaria Activity Score over 7 Days)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hiscr',                name: 'HiSCR (Hidradenitis Suppurativa Clinical Response)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'hurley-stage',         name: 'Hurley Staging (Hidradenitis Suppurativa)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'poem',                 name: 'POEM (Patient-Oriented Eczema Measure)',           group: 'G', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'alden',                name: 'ALDEN (Drug Causality in SJS/TEN)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pest',                 name: 'PEST (Psoriatic Arthritis Screening Tool)',        group: 'G', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'glasgow-7-point-checklist', name: 'Weighted Glasgow 7-Point Checklist (Melanoma)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v224: neurology screening, disability & epilepsy outcome. lib/neurology-v224.js,
  // RV224. Each verified absent (spec-v85 §6.2); each screens / classifies / scores, none orders.
  { id: 'id-migraine',          name: 'ID Migraine Screener',                             group: 'G', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'onls',                 name: 'ONLS (Overall Neuropathy Limitations Scale)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'end-it-score',         name: 'END-IT Score (Status Epilepticus Outcome)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'engel-classification', name: 'Engel Epilepsy Surgery Outcome Class',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ilae-surgical-outcome', name: 'ILAE Epilepsy Surgery Outcome Class',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'salzburg-ncse-criteria', name: 'Salzburg Criteria for Nonconvulsive Status Epilepticus', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'dhi',                  name: 'Dizziness Handicap Inventory (DHI)',               group: 'G', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  // spec-v225: obstetrics & gynecology scoring. lib/obgyn-v225.js, RV225.
  // Each verified absent (spec-v85 §6.2); each scores / classifies, none orders.
  { id: 'nugent-score',         name: 'Nugent Score (Bacterial Vaginosis Gram Stain)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'amsel-criteria',       name: 'Amsel Criteria (Bacterial Vaginosis)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ferriman-gallwey',     name: 'Modified Ferriman-Gallwey Hirsutism Score',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pbac-hmb',             name: 'PBAC (Pictorial Blood Loss Assessment Chart)',     group: 'G', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'thompson-hie',         name: 'Thompson Score (Neonatal Encephalopathy)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'menopause-rating-scale', name: 'Menopause Rating Scale (MRS)',                   group: 'G', audiences: ['clinicians', 'educators', 'patients'], clinical: true },
  { id: 'kupperman-index',      name: 'Blatt-Kupperman Menopausal Index',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v226: nephrology, electrolyte & fluid formulas. lib/nephrology-v226.js,
  // RV226. Each verified absent (spec-v85 §6.2); each estimates / stratifies, none orders.
  { id: 'watson-tbw',           name: 'Watson Total Body Water',                          group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'salazar-corcoran',     name: 'Salazar-Corcoran Creatinine Clearance (Obesity)',  group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'epvs',                 name: 'Estimated Plasma Volume Status (ePVS)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'furosemide-stress-test', name: 'Furosemide Stress Test (AKI Progression)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fe-bicarbonate',       name: 'Fractional Excretion of Bicarbonate (FEHCO3)',     group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'corrected-potassium-ph', name: 'pH-Corrected Serum Potassium',                   group: 'E', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v227: closing cross-domain slice (Bedside Decision & Physiology program,
  // +100 milestone). lib/mixed-v227.js, RV227. Each verified absent (spec-v85 §6.2);
  // each classifies / stratifies, none orders. who-dengue-2009 carries a
  // docs/citation-staleness.md row (WHO acronym).
  { id: 'icbd-2014-behcet',     name: 'ICBD 2014 (Behçet Disease Criteria)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'isg-1990-behcet',      name: 'ISG 1990 Criteria (Behçet Disease)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'batt',                 name: 'BATT Score (Trauma Hemorrhage / TXA)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'denver-ed-tof',        name: 'Denver ED Trauma Organ Failure Score',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ets',                  name: 'Emergency Transfusion Score (ETS)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'who-dengue-2009',      name: 'WHO 2009 Dengue Case Classification',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v228: microcytic-anemia RBC discrimination indices. lib/mixed-v228.js,
  // RV228. Each verified absent (spec-v85 §6.2); each screens beta-thalassemia
  // trait vs iron-deficiency anemia (sibling to mentzer/shine-lal), none diagnoses
  // or orders. Formulas/cutoffs >= 2-source verified (spec-v97).
  { id: 'england-fraser-index', name: 'England & Fraser Index (Thalassemia vs Iron Deficiency)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sirdah-index',         name: 'Sirdah Index (Thalassemia vs Iron Deficiency)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rdw-index',            name: 'RDW Index / RDWI (Thalassemia vs Iron Deficiency)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'srivastava-index',     name: 'Srivastava Index (Thalassemia vs Iron Deficiency)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ehsani-index',         name: 'Ehsani Index (Thalassemia vs Iron Deficiency)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v229: CBC-derived count & inflammation indices (1000-tile milestone).
  // lib/hematology-v229.js, RV229. Each verified absent (spec-v85 §6.2); each
  // computes a lab value from CBC inputs, none diagnoses or orders (spec-v11 §5.3).
  // Formulas/bands >= 2-source verified (spec-v97).
  { id: 'aec',                  name: 'Absolute Eosinophil Count (AEC, eosinophilia grading)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nlr',                  name: 'Neutrophil-to-Lymphocyte Ratio (NLR)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'plr',                  name: 'Platelet-to-Lymphocyte Ratio (PLR)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sii',                  name: 'Systemic Immune-Inflammation Index (SII)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v230: prognostic inflammation indices (extends the v229 index family).
  // lib/inflam-v230.js, RV230. Each verified absent (spec-v85 6.2, incl. MCP
  // adapters); each computes a lab value, none diagnoses or orders (spec-v11 5.3).
  // Formulas >= 2-source verified (spec-v97).
  { id: 'lmr',                  name: 'Lymphocyte-to-Monocyte Ratio (LMR)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'siri',                 name: 'Systemic Inflammation Response Index (SIRI)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'piv',                  name: 'Pan-Immune-Inflammation Value (PIV)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'crp-albumin-ratio',    name: 'CRP-to-Albumin Ratio (CAR)',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v231: nutrition/inflammation prognostic tools (extends v229/v230).
  // lib/prognostic-v231.js, RV231. Each verified absent (spec-v85 6.2, incl. MCP
  // adapters); each computes a score/lab value, none diagnoses or orders (spec-v11
  // 5.3). Cutoffs/formulas >= 2-source verified (spec-v97).
  { id: 'naples-prognostic-score', name: 'Naples Prognostic Score',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'nmr',                  name: 'Neutrophil-to-Monocyte Ratio (NMR)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'far',                  name: 'Fibrinogen-to-Albumin Ratio (FAR)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v232: thrombosis/coagulation bedside scores. lib/coagscore-v232.js,
  // RV232. Each verified absent (spec-v85 6.2, incl. MCP adapters); each grades/
  // classifies, none diagnoses or orders (spec-v11 5.3). Point systems >= 2-source
  // verified (spec-v97).
  { id: 'villalta',             name: 'Villalta Scale (Post-Thrombotic Syndrome)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v233: quantitative bedside estimators. lib/estimators-v233.js, RV233.
  // Each verified absent (spec-v85 6.2, incl. MCP adapters); each computes a ratio/
  // estimate/threshold, none diagnoses or orders (spec-v11 5.3). Formulas/cutoffs
  // >= 2-source verified (spec-v97).
  { id: 'evans-index',          name: 'Evans Index (Ventricular Enlargement)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fohr',                 name: 'Frontal-Occipital Horn Ratio (FOHR)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'age-adjusted-d-dimer', name: 'Age-Adjusted D-Dimer Cutoff',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'deurenberg-body-fat',  name: 'Deurenberg Body-Fat Estimate',                     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v234: dermatology scoring indices. lib/dermscore-v234.js, RV234. Each
  // verified absent (spec-v85 6.2, incl. MCP adapters); each grades/classifies
  // severity, none diagnoses or orders (spec-v11 5.3). Formulas >= 2-source
  // verified (spec-v97).
  { id: 'masi',                 name: 'MASI (Melasma Area and Severity Index)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'salt-score',           name: 'SALT (Severity of Alopecia Tool)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'napsi',                name: 'NAPSI (Nail Psoriasis Severity Index)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vancouver-scar-scale', name: 'Vancouver Scar Scale (VSS)',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v235: pain / disability screening instruments. lib/painscore-v235.js,
  // RV235. Each verified absent (spec-v85 6.2, incl. MCP adapters); each screens/
  // grades, none diagnoses or orders (spec-v11 5.3). Point systems >= 2-source
  // verified (spec-v97).
  { id: 'dn4-neuropathic-pain', name: 'DN4 Neuropathic Pain Screen',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lanss-pain-scale',     name: 'LANSS Pain Scale',                                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'roland-morris-disability', name: 'Roland-Morris Disability Questionnaire',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'startback',            name: 'STarT Back Screening Tool (low back pain risk)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fabq',                 name: 'FABQ (Fear-Avoidance Beliefs Questionnaire)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'neck-disability-index', name: 'Neck Disability Index (NDI)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v236: ophthalmology / refractive calculators. lib/ophtho-v236.js, RV236.
  // Each verified absent (spec-v85 6.2, incl. MCP adapters); each computes an
  // optical value or risk score, none diagnoses or orders (spec-v11 5.3). Formulas
  // >= 2-source verified (spec-v97).
  { id: 'spherical-equivalent', name: 'Spherical Equivalent',                             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'vertex-distance',      name: 'Vertex Distance Power Conversion',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'percent-tissue-altered', name: 'Percent Tissue Altered (LASIK Ectasia Risk)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'randleman-erss',       name: 'Randleman Ectasia Risk Score System',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v237: cardiology ECG / echo bedside calculators. lib/cardioecho-v237.js,
  // RV237. Each verified absent (spec-v85 6.2, incl. MCP adapters); each scores/
  // classifies/computes a value, none diagnoses or orders (spec-v11 5.3). Point
  // systems/formulas >= 2-source verified (spec-v97).
  { id: 'romhilt-estes',        name: 'Romhilt-Estes LVH Point Score',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wilkins-score',        name: 'Wilkins Mitral Valve Echo Score',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mitral-valve-area-pht', name: 'Mitral Valve Area by Pressure Half-Time',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'aortic-dvi',           name: 'Aortic Dimensionless Index',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rate-pressure-product', name: 'Rate-Pressure Product (Double Product)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v238: anthropometric / metabolic estimators. lib/anthro-v238.js, RV238.
  // Each verified absent (spec-v85 6.2, incl. MCP adapters); each estimates a value,
  // none diagnoses or orders (spec-v11 5.3). Formulas >= 2-source verified (spec-v97).
  { id: 'relative-fat-mass',    name: 'Relative Fat Mass (RFM)',                          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'body-roundness-index', name: 'Body Roundness Index (BRI)',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'navy-body-fat',        name: 'US Navy Body-Fat Estimate',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'egdr',                 name: 'Estimated Glucose Disposal Rate (eGDR)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v239: hepatology / GI-surgery scores. lib/gisurg-v239.js, RV239. Each
  // verified absent (spec-v85 6.2, incl. MCP adapters); each scores/classifies risk,
  // none diagnoses or orders (spec-v11 5.3). Point systems/formulas >= 2-source
  // verified (spec-v97).
  { id: 'bonacini-cds',         name: 'Bonacini Cirrhosis Discriminant Score',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'guci',                 name: 'Goteborg University Cirrhosis Index (GUCI)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mannheim-peritonitis-index', name: 'Mannheim Peritonitis Index',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'boey-score',           name: 'Boey Score (Perforated Peptic Ulcer)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v240: palliative / rehabilitation functional measures. lib/rehab-v240.js,
  // RV240. Each verified absent (spec-v85 6.2, incl. MCP adapters); each sums/
  // estimates a value, none diagnoses or orders (spec-v11 5.3). Scoring/formulas
  // >= 2-source verified (spec-v97).
  { id: 'esas-symptom-assessment', name: 'Edmonton Symptom Assessment System (ESAS)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rivermead-mobility-index', name: 'Rivermead Mobility Index',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'six-minute-walk-predicted', name: 'Predicted 6-Minute Walk Distance',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'quickdash',            name: 'QuickDASH (Upper-Limb Disability)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'simple-shoulder-test', name: 'Simple Shoulder Test (SST)',                          group: 'G', audiences: ['clinicians', 'patients', 'educators'], clinical: true },
  { id: 'cts6',                 name: 'CTS-6 (Carpal Tunnel Syndrome Clinical Diagnosis)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bctq',                 name: 'Boston Carpal Tunnel Questionnaire (BCTQ)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v241: geriatric assessment tools. lib/geri-v241.js, RV241. Each verified
  // absent (spec-v85 6.2, incl. MCP adapters); each screens/scores/estimates, none
  // diagnoses or orders (spec-v11 5.3). Scoring/formulas >= 2-source verified
  // (spec-v97).
  { id: 'groningen-frailty-indicator', name: 'Groningen Frailty Indicator (GFI)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'short-physical-performance-battery', name: 'Short Physical Performance Battery (SPPB)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'osteoporosis-self-assessment-tool', name: 'Osteoporosis Self-Assessment Tool (OST)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'five-times-sit-to-stand', name: 'Five-Times Sit-to-Stand Test',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v242: environmental heat / cold exposure indices. lib/environ-v242.js,
  // RV242. Each verified absent (spec-v85 6.2, incl. MCP adapters); each computes an
  // apparent-temperature / heat-stress value, none diagnoses or orders (spec-v11
  // 5.3). Formulas >= 2-source verified (spec-v97).
  { id: 'heat-index',           name: 'Heat Index (Apparent Temperature)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'humidex',              name: 'Humidex',                                          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wind-chill',           name: 'Wind Chill Index',                                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'wbgt',                 name: 'Wet-Bulb Globe Temperature (WBGT)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v243: ENT / sleep screening tools. lib/entsleep-v243.js, RV243. Each
  // verified absent (spec-v85 6.2, incl. MCP adapters); each scores/screens/computes
  // a value, none diagnoses or orders (spec-v11 5.3). Point systems/formulas
  // >= 2-source verified (spec-v97).
  { id: 'nose-scale',           name: 'NOSE Scale (Nasal Obstruction)',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'rfs-reflux-finding',   name: 'Reflux Finding Score (RFS)',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'no-apnea-score',       name: 'No-Apnea OSA Screen',                              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sleep-efficiency',     name: 'Sleep Efficiency Index',                           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v244: sports-medicine / MSK measures. lib/sportsmsk-v244.js, RV244. Each
  // verified absent (spec-v85 6.2, incl. MCP adapters); each scores/grades, none
  // diagnoses or orders (spec-v11 5.3). Point systems >= 2-source verified (spec-v97).
  { id: 'lysholm-knee-score',   name: 'Lysholm Knee Score',                               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'marx-activity-rating', name: 'Marx Activity Rating Scale',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'foot-posture-index',   name: 'Foot Posture Index (FPI-6)',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'johnson-strom-flatfoot', name: 'Johnson and Strom Classification (Adult-Acquired Flatfoot)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bess-balance-error',   name: 'Balance Error Scoring System (BESS)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v245: hematology discrimination indices + HS severity. lib/hemederm-v245.js,
  // RV245. Each verified absent (spec-v85 6.2, incl. MCP adapters); each computes an
  // index/score, none diagnoses or orders (spec-v11 5.3). Formulas/point systems
  // >= 2-source verified (spec-v97).
  { id: 'shine-lal-index',      name: 'Shine & Lal Index',                                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'green-king-index',     name: 'Green & King Index',                               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'percent-platelet-recovery', name: 'Percent Platelet Recovery (PPR)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ihs4',                 name: 'IHS4 (Hidradenitis Suppurativa Severity)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v246: IBD / GI activity indices. lib/ibd-v246.js, RV246. Each verified
  // absent (spec-v85 6.2, incl. MCP adapters); each scores/grades disease activity,
  // none diagnoses or orders (spec-v11 5.3). Point systems >= 2-source verified
  // (spec-v97).
  { id: 'sccai',                name: 'Simple Clinical Colitis Activity Index (SCCAI)',   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pucai',                name: 'Pediatric Ulcerative Colitis Activity Index (PUCAI)',      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bbps-boston',          name: 'Boston Bowel Preparation Scale (BBPS)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'simplified-aih',       name: 'Simplified Autoimmune Hepatitis Criteria',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v247: pediatric acute-care + toxicology tools. lib/pedstox-v247.js, RV247.
  // Each verified absent (spec-v85 6.2, incl. MCP adapters); each scores/estimates,
  // none diagnoses or orders (spec-v11 5.3). Point systems/formulas >= 2-source
  // verified (spec-v97).
  { id: 'pediatric-trauma-score', name: 'Pediatric Trauma Score (Tepas)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bind-score',           name: 'BIND Score (Bilirubin Encephalopathy)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'widmark-bac',          name: 'Widmark Blood-Alcohol Estimate',                   group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'povoc-ponv',           name: 'POVOC Pediatric Postoperative Vomiting Score',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v248: wound-care + infectious-disease scores. lib/woundid-v248.js, RV248.
  // Each verified absent (spec-v85 6.2, incl. MCP adapters); each scores/classifies
  // risk, none diagnoses or orders (spec-v11 5.3). Point systems >= 2-source verified
  // (spec-v97).
  { id: 'absi-burn',            name: 'Abbreviated Burn Severity Index (ABSI)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sinbad-score',         name: 'SINBAD Diabetic Foot Ulcer Score',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'atlas-cdi',            name: 'ATLAS Score (C. difficile Infection)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'increment-cpe',        name: 'INCREMENT-CPE Mortality Score',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v249: renal & respiratory bedside formulas. lib/renalpulm-v249.js, RV249.
  // Each verified absent (spec-v85 6.2, incl. MCP adapters); each computes a value,
  // none diagnoses or orders (spec-v11 5.3). Formulas >= 2-source verified (spec-v97).
  { id: 'renal-failure-index',  name: 'Renal Failure Index (RFI)',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'feua',                 name: 'Fractional Excretion of Uric Acid (FEUA)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bronchodilator-response', name: 'Bronchodilator Responsiveness',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'integrative-weaning-index', name: 'Integrative Weaning Index (IWI)',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v250: obstetric calculators. lib/obgyn-v250.js, RV250. Each verified absent
  // (spec-v85 6.2, incl. MCP adapters); each computes a rate/dating/score, none
  // diagnoses or orders (spec-v11 5.3). Formulas/point systems >= 2-source verified
  // (spec-v97).
  { id: 'pearl-index',          name: 'Pearl Index (Contraceptive Failure Rate)',         group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'robinson-crl-dating',  name: 'Robinson-Fleming CRL Dating',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'carpreg-ii',           name: 'CARPREG II Cardiac Risk in Pregnancy',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'malinas-score',        name: 'Malinas Score (Imminent Delivery)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v251: cardiometabolic formulas. lib/cardiometab-v251.js, RV251. Each
  // verified absent (spec-v85 6.2, incl. MCP adapters); each computes a value, none
  // diagnoses or orders (spec-v11 5.3). Formulas >= 2-source verified (spec-v97).
  { id: 'corrected-timi-frame-count', name: 'Corrected TIMI Frame Count (cTFC)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'tpe-qt-ratio',         name: 'Tp-e/QT Ratio',                                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'spise',                name: 'SPISE (Insulin Sensitivity Estimator)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'atherogenic-index-of-plasma', name: 'Atherogenic Index of Plasma (AIP)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v252: orthopedic / spine radiographic ratios. lib/orthospine-v252.js,
  // RV252. Each verified absent (spec-v85 6.2, incl. MCP adapters); each computes a
  // ratio/grade/score, none diagnoses or orders (spec-v11 5.3). Ratios/scores
  // >= 2-source verified (spec-v97).
  { id: 'insall-salvati-ratio', name: 'Insall-Salvati Ratio (Patellar Height)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'torg-pavlov-ratio',    name: 'Torg-Pavlov Ratio (Cervical Stenosis)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'meyerding-spondylolisthesis', name: 'Meyerding Spondylolisthesis Grade',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'beighton-hypermobility', name: 'Beighton Hypermobility Score',                    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v253: radiologic measurements & scores. lib/radmeasure-v253.js, RV253. Each
  // verified absent (spec-v85 6.2, incl. MCP adapters); each computes a percentage/
  // score/grade/volume, none diagnoses or orders (spec-v11 5.3). Formulas/point
  // systems >= 2-source verified (spec-v97).
  { id: 'nascet-carotid-stenosis', name: 'NASCET Carotid Stenosis',                        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'helsinki-ct-score',    name: 'Helsinki CT Score (TBI)',                          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'genant-vertebral-fracture', name: 'Genant Vertebral Fracture Grade',             group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'testicular-volume',    name: 'Testicular Volume (Lambert)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v254: ENT / urology / psychiatry screening tools. lib/enturopsych-v254.js,
  // RV254. Each verified absent (spec-v85 6.2, incl. MCP adapters); each scores/
  // grades/computes a value, none diagnoses or orders (spec-v11 5.3). Point systems
  // >= 2-source verified (spec-v97).
  { id: 'reflux-symptom-index', name: 'Reflux Symptom Index (RSI)',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'lund-mackay',          name: 'Lund-Mackay CT Sinus Score',                       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'bladder-outlet-obstruction-index', name: 'Bladder Outlet Obstruction Index (BOOI)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'fagerstrom-ftnd',      name: 'Fagerstrom Nicotine Dependence (FTND)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v255: risk & severity scores. lib/riskscores-v255.js, RV255. Each verified
  // absent (spec-v85 6.2, incl. MCP adapters); each scores/grades risk, none
  // diagnoses or orders (spec-v11 5.3). Point systems >= 2-source verified (spec-v97).
  { id: 'vcss',                 name: 'Venous Clinical Severity Score (VCSS)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pen-fast',             name: 'PEN-FAST Penicillin Allergy Rule',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'harris-hip-score',     name: 'Harris Hip Score',                                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'koivuranta-ponv',      name: 'Koivuranta PONV Score',                            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v256: rheumatology + critical-care tools. lib/rheumcrit-v256.js, RV256.
  // Each verified absent (spec-v85 6.2, incl. MCP adapters); each scores/grades/
  // computes a value, none diagnoses or orders (spec-v11 5.3). Point systems/formulas
  // >= 2-source verified (spec-v97).
  { id: 'mases-enthesitis',     name: 'MASES Enthesitis Score',                           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mmt8-myositis',        name: 'Manual Muscle Testing-8 (MMT-8)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'intubation-difficulty-scale', name: 'Intubation Difficulty Scale (IDS)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'crop-index',           name: 'CROP Weaning Index',                               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v257: diving / hyperbaric-medicine formulas. lib/dive-v257.js, RV257. Each
  // verified absent (spec-v85 6.2, incl. MCP adapters); each computes a depth/
  // exposure value, none diagnoses or orders (spec-v11 5.3). Formulas >= 2-source
  // verified (spec-v97).
  { id: 'maximum-operating-depth', name: 'Nitrox Maximum Operating Depth (MOD)',           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'equivalent-air-depth', name: 'Nitrox Equivalent Air Depth (EAD)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'oxygen-toxicity-units', name: 'Pulmonary Oxygen Toxicity Units (OTU)',            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v258: acute & primary-care decision rules. lib/decision-rules-v258.js, RV258.
  // Each verified absent (spec-v85 6.2, incl. MCP adapters); each computes a risk/
  // eligibility category, none images/admits/discharges/prescribes (spec-v11 5.3).
  // Criteria >= 2-source verified (spec-v97).
  { id: 'canadian-ct-head',     name: 'Canadian CT Head Rule',                            group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sf-syncope',           name: 'San Francisco Syncope Rule (CHESS)',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'mcisaac',              name: 'McIsaac Score (Modified Centor)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v260: pneumonia severity & antimicrobial-stewardship risk. lib/pneumonia-risk-v260.js,
  // RV260. Each verified absent (spec-v85 6.2, incl. MCP adapters); each computes a
  // severity/resistance-risk category, none admits/transfers/prescribes (spec-v11 5.3).
  // Criteria verified against the primary papers' point tables (spec-v97).
  { id: 'a-drop',               name: 'A-DROP Score (JRS CAP Severity)',                  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'drip-score',           name: 'DRIP Score (Drug Resistance in Pneumonia)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'shorr',                name: 'Shorr Score (MRSA Pneumonia Risk)',                group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v261: acute-abdomen & emergency-general-surgery risk. lib/acute-abdomen-v261.js,
  // RV261. Each verified absent (spec-v85 6.2, incl. MCP adapters); each computes a
  // probability or mortality-risk category, none authors an operative/imaging/admission/
  // discharge order (spec-v11 5.3). Weights verified against the primary papers (spec-v97).
  { id: 'ripasa',               name: 'RIPASA Score (Appendicitis)',                      group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'pulp',                 name: 'PULP Score (Peptic Ulcer Perforation Mortality)',  group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'emergency-surgery-score', name: 'Emergency Surgery Score (ESS)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v262: pediatric acute assessment. lib/pediatric-acute-v262.js, RV262. Each
  // verified absent (spec-v85 6.2); each computes a risk/eligibility category, none
  // authors an imaging/lumbar-puncture/admission/prescribing order (spec-v11 5.3).
  // Bands/criteria verified against the primary papers (spec-v97).
  { id: 'lab-score',            name: 'Lab-score (Serious Bacterial Infection)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'chalice',              name: 'CHALICE Pediatric Head-Injury Rule',               group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'egami',                name: 'Egami Score (IVIG Resistance, Kawasaki)',          group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v263: respiratory & maternal acute risk. lib/respiratory-maternal-v263.js, RV263.
  // Each verified absent (spec-v85 6.2); each computes a mortality/risk category, none
  // authors an admission/transfer/discharge/prescribing order (spec-v11 5.3). Weights/bands
  // verified against the primary papers (spec-v97).
  { id: 'mulbsta',              name: 'MuLBSTA Score (Viral Pneumonia Mortality)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'ottawa-copd',          name: 'Ottawa COPD Risk Scale',                           group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'sepsis-obstetrics-score', name: 'Sepsis in Obstetrics Score (SOS)',              group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v265: massive-transfusion prediction. lib/massive-transfusion-v265.js, RV265.
  // ABC ships; McLaughlin + PWH parked this slice (spec-v265 7, not reproducible from >= 2
  // open sources). Verified absent (spec-v85 6.2); computes a trigger category, no
  // transfusion/protocol-activation order (spec-v11 5.3). Items verified (spec-v97).
  { id: 'abc-transfusion-score', name: 'ABC Score (Massive Transfusion)',                 group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v266: localized RCC prognosis after nephrectomy. lib/rcc-prognosis-v266.js, RV266.
  // SSIGN ships; Leibovich + UISS parked this slice (spec-v266 7, tables not reproducible
  // from >= 2 independent open sources). Verified absent (spec-v85 6.2); computes a risk
  // group / survival estimate, no surveillance/adjuvant/biopsy order (spec-v11 5.3).
  { id: 'ssign-score',          name: 'SSIGN Score (RCC Cancer-Specific Survival)',       group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'leibovich-rcc',        name: 'Leibovich Score (clear-cell RCC progression)',     group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  { id: 'uiss-rcc',             name: 'UISS (UCLA Integrated Staging System, RCC)',        group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v267: the HALP score - hemoglobin x albumin x lymphocytes / platelets, a
  // composite nutrition/inflammation/immune-reserve prognostic index. lib/inflam-v267.js,
  // RV267. Extends the spec-v229/v230 index family. Verified absent (spec-v85 6.2);
  // computes a lab value, no diagnosis or treatment order (spec-v11 5.3). A lower value
  // is less favorable; cutoff is cohort/cancer-specific (spec-v97).
  { id: 'halp-score',           name: 'HALP Score (Hemoglobin, Albumin, Lymphocyte, Platelet)', group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
  // spec-v268: the Advanced Lung Cancer Inflammation Index (ALI) - BMI x albumin / NLR,
  // a composite nutrition/inflammation prognostic index. lib/inflam-v268.js, RV268.
  // Extends the spec-v229/v230/v267 index family. Verified absent (spec-v85 6.2);
  // computes a lab-derived value, no diagnosis or treatment order (spec-v11 5.3). A lower
  // value is less favorable; cutoff is cohort/cancer-specific (spec-v97).
  { id: 'ali-index',            name: 'Advanced Lung Cancer Inflammation Index (ALI)',    group: 'G', audiences: ['clinicians', 'educators'], clinical: true },
];

const UTIL_BY_ID = new Map(UTILITIES.map((u) => [u.id, u]));

const CLINICAL_NOTICE_TEXT =
  'This is a math aid for verification. Institutional protocols and clinician judgment govern any clinical decision.';

// 1063 of the 1564 tiles said that twice. The generic notice goes above the
// inputs on every clinical tile; a third of the views then close with their
// own, longer version of the same sentence -- "Decision support, not a
// verdict. The result is the cited source's, computed from the inputs you
// enter. The management decision stays with the clinician and local protocol."
// Two disclaimers on one screen is one disclaimer and one piece of noise, and
// the reader learns to skip both.
//
// So the generic one yields to the specific one. A view that states the same
// thing in its own words -- naming what the tool does not decide, and who
// does -- keeps its sentence and the banner is dropped; a view that states
// nothing keeps the banner. Recognised by a closed set of openings rather
// than by keyword, because "the clinician" appears in plenty of prose that is
// not a disclaimer.
// spec-v1157: the recogniser moved to lib/own-notice.js, because
// test/integration/one-disclaimer.spec.js had a second, already-drifted copy of it
// -- and that sweep exists to police exactly this decision.
function dropDuplicateNotice(content, body) {
  const notice = content.querySelector('.clinical-notice');
  if (notice && tileStatesItsOwnNotice(body)) notice.remove();
}

// spec-v29 wave 29-2: tiles deleted from UTILITIES whose permalink
// hashes still resolve. The router sends them to the home view with a
// one-line removed-note (spec-v29 sec 2.7). The map carries the
// per-group note text so the explanation matches the deletion bucket.
// spec-v915: ids RETIRED because the tile was the same instrument twice
// (spec-v913 found them, spec-v914 removed them). Unlike REMOVED_V29_IDS below,
// these are NOT gone -- the instrument is still here under the surviving id, so
// a permalink to a retired id REDIRECTS rather than explaining a removal.
//
// This mirrors data/id-aliases.json, which is what the MCP server reads.
// scripts/check-mcp-catalog.mjs holds the two in step: an alias in one and not
// the other fails the build, because an agent self-healing while a reader lands
// on the home page is the exact split this pair exists to prevent.
const RETIRED_TILE_ALIASES = new Map([
  ['forrest', 'forrest-classification'],
  ['gbs', 'glasgow-blatchford'],
  ['osi-oxygenation', 'oxygenation-index'],
  ['university-texas-dfu', 'ut-diabetic-foot'],
  // spec-v948: the four the parenthetical blind spot had hidden (spec-v947).
  ['cincinnati', 'cpss'],
  ['abc-mtp', 'abc-transfusion-score'],
  ['ips-hodgkin', 'hodgkin-ips'],
  ['sort', 'sort-mortality'],
  // spec-v973: the four the CITATION signal found (spec-v972). None was reachable by name.
  ['qtc-suite', 'qtc'],
  ['kings-score', 'king-score'],
  ['four-ts', 'four-ts-hit'],
  ['bsa_burn', 'lund-browder'],
  // spec-v1642: two pairs added after the spec-v972 finder ran, each one paper twice.
  ['hatch-af', 'hatch-score'],
  ['hill-flap-valve', 'hill-grade'],
]);

const REMOVED_V29_IDS = new Map([
  // Group A (wave 29-2 Group A PR): 19 code-reference lookups.
  ...[
    'icd10', 'hcpcs', 'cpt', 'ndc', 'pos-codes', 'modifier-codes',
    'revenue-codes', 'carc', 'rarc', 'hcpcs-mod', 'pos-lookup',
    'tob-decode', 'rev-table', 'nubc-codes', 'drg-lookup', 'apc-lookup',
    'pcs-lookup', 'rxnorm-lookup', 'ndc-rxnorm',
  ].map((id) => [id, 'This tool is no longer available. Use the upstream code source (CMS, FDA, NUBC, AMA, X12) or your EHR\'s lookup.']),
  // Group C / L (wave 29-2 Group C/L PR): 15 patient-literacy and
  // form-locator / glossary tiles.
  ...[
    'decoder', 'insurance', 'eob-decoder', 'no-surprises',
    'insurance-card', 'abn-explainer', 'msn-decoder', 'idr-eligibility',
    'birthday-rule', 'cobra-timeline', 'medicare-enrollment', 'aca-sep',
    'cms1500', 'ub04', 'eob-glossary',
  ].map((id) => [id, 'This tool is no longer available. The workflow generators (appeal letter, HIPAA Right of Access) remain; the static decoders and eligibility infographics are out.']),
  // Group I (wave 29-2 Group I PR): 10 field-medicine reference cards.
  ...[
    'adult-arrest-ref', 'peds-arrest-ref', 'defib', 'toxidromes',
    'dot-erg', 'niosh-pg', 'cpr-numeric', 'tccc', 'hypothermia',
    'heat-illness',
  ].map((id) => [id, 'This tool is no longer available. Use the AHA wallet card, PHMSA ERG, NIOSH Pocket Guide, or your protocol app. The field-medicine calculators (peds-weight-dose, burn-fluid, naloxone, NEXUS, START triage, etc.) remain.']),
  // Group K / O (wave 29-2 Group K/O PR): 8 reference-range and
  // wallet-card tiles.
  ...[
    'lab-ranges', 'lab-adult', 'lab-peds', 'tdm-levels', 'tox-levels',
    'high-alert', 'high-alert-card', 'iv-to-po',
  ].map((id) => [id, 'This tool is no longer available. Use your institution\'s lab reference ranges, the ISMP high-alert list, or your formulary. The calculators that consume these thresholds inside their math (e.g. lab-interpret, NEWS2, abx-renal) remain.']),
  // Group G non-scores (wave 29-2 Group G PR): 5 single-class clinical
  // reference tiles (Beers, peds-vitals, ASA, Mallampati, mRS). The
  // scoring tiles in Group G (NIHSS, CHA2DS2-VASc, Wells, etc.) remain.
  ...[
    'beers', 'peds-vitals', 'asa', 'mallampati', 'mrs',
  ].map((id) => [id, 'This tool is no longer available. Use the upstream source (AGS Beers Criteria, PALS reference table, ASA Physical Status statement, the original Mallampati or Modified Rankin Scale publication) or your protocol. The scoring calculators (NIHSS, CHA2DS2-VASc, Wells, GRACE, HEART, etc.) remain.']),
]);

// ----- DOM helpers ---------------------------------------------------------

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const key of Object.keys(attrs)) {
      const value = attrs[key];
      if (value === false || value === null || value === undefined) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.startsWith('data-')) node.setAttribute(key, value);
      else if (key.startsWith('aria-')) node.setAttribute(key, value);
      else if (key === 'href' || key === 'type' || key === 'role' || key === 'id' || key === 'for') node.setAttribute(key, value);
      else node.setAttribute(key, value);
    }
  }
  if (children) {
    for (const child of children) {
      if (child === null || child === undefined) continue;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
  }
  return node;
}

function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

// ----- Filter state --------------------------------------------------------

// spec-v29 §5.3: Nurse is the default-selected audience chip on first visit
// (nurse-first pivot). URL-hash persists divergence from this default.
const filterState = { audience: 'nurse' };


// spec-v29 §5.3: chips and back-end audience tokens are decoupled, but the
// prompt-ranker and synonym matcher still want a single audience hint per
// query. Map the active chip to its closest back-end audience tag.
const CHIP_TO_AUDIENCE_HINT = {
  all: 'all',
  nurse: 'clinicians',
  doctor: 'clinicians',
  pharmacist: 'clinicians',
  rt: 'clinicians',
  ems: 'field',
  'biller-coder': 'billers',
  educator: 'educators',
};




// spec-v11 §4.1: visible specialty / category labels. The letter is the
// legacy id retained inside UTILITIES entries so deep links keep working;
// the label is the visible name everywhere a user sees it.
const GROUP_LABELS = {
  A: 'Billing & Coding',
  // spec-v77 §3: the computational reimbursement/payment/edit group.
  B: 'Billing & Reimbursement',
  C: 'Insurance & Patient Literacy',
  E: 'Clinical Math & Conversions',
  F: 'Medication & Infusion',
  G: 'Clinical Scoring & Risk',
  H: 'Workflow & Documentation',
  I: 'EMS & Field Medicine',
  J: 'Immunization & Infectious Disease',
  K: 'Reference Ranges',
  L: 'Insurance Glossary',
  M: 'State & Coverage Reference',
  N: 'Pediatrics & Neonatal',
  O: 'High-Alert & Safety',
  // spec-v52 §10.1: new top-level group for revenue-cycle / utilization
  // tiles. Ships with one tile (pa-lint) at v52-1b close.
  P: 'Revenue Cycle & Utilization',
  // spec-v1501 §1: medication access, coverage operations and pharmacy.
  Q: 'Medication Access & Pharmacy',
};



// spec-v7 §3.2: in-memory cache of the loaded synonym table. Empty until
// loadSynonyms() resolves the curated synonym table at boot. Until it lands,
// SYNONYM_ENTRIES is empty and resolvePrompt() ranks on name/id tokens only, so
// the hero search degrades gracefully (synonyms are an accelerator, not a hard
// dependency).
let SYNONYM_ENTRIES = [];

// plain-language-search: the natural-language search corpus, keyed by tile id.
// Empty until loadSearchCorpus() resolves at boot; on failure it stays empty and
// tileCorpus() desc falls back to '' (the corpus is an accelerator, not a hard
// dependency, exactly like SYNONYM_ENTRIES).
let SEARCH_CORPUS = {};

// spec-v8 §4.3: assemble the tile corpus the synonym resolver reads.
// id / name / group / audiences come from UTILITIES; tags + specialties from
// META[id]. The per-tile description was scraped from the home tile-grid before
// spec-v51/v53 removed that grid; it is now filled from the search corpus
// (adapter summary + interpretation-band prose) when that has loaded, so a query
// term living only in a tile's summary/bands still routes -- and stays '' until
// then, ranking on name / id / tags / specialties as before.
let TILE_CORPUS_CACHE = null;
function tileCorpus() {
  if (TILE_CORPUS_CACHE) return TILE_CORPUS_CACHE;
  TILE_CORPUS_CACHE = UTILITIES.map((u) => ({
    id: u.id,
    name: u.name,
    group: u.group,
    audiences: u.audiences || [],
    desc: corpusDesc(SEARCH_CORPUS[u.id]),
    tags: (META[u.id] && Array.isArray(META[u.id].tags)) ? META[u.id].tags : [],
    // spec-v11 §4.3: optional specialty tags, additive search tokens.
    specialties: (META[u.id] && Array.isArray(META[u.id].specialties)) ? META[u.id].specialties : [],
  }));
  return TILE_CORPUS_CACHE;
}

// spec-v940: the related-tools shortlist for a tile with no curated siblings.
// Two signals, both already loaded: the tile's own name and its specialties,
// weighted by how rare each is across the catalog (lib/related.js). Built once,
// lazily -- it is only ever needed once a tile with no curated list is opened.
let RELATED_INDEX_CACHE = null;
function relatedFill(id) {
  if (!RELATED_INDEX_CACHE) {
    const tiles = tileCorpus();
    const specialties = new Map(tiles.map((t) => [t.id, t.specialties]));
    RELATED_INDEX_CACHE = { tiles, index: buildRelatedIndex(tiles, specialties) };
  }
  const current = RELATED_INDEX_CACHE.tiles.find((t) => t.id === id);
  if (!current) return [];
  return pickRelated(RELATED_INDEX_CACHE.tiles, current, RELATED_INDEX_CACHE.index, null).map((t) => t.id);
}

function audienceHint() {
  return CHIP_TO_AUDIENCE_HINT[filterState.audience] || 'all';
}




// ----- Routing -------------------------------------------------------------

const HOME_VIEW_HTML_ID = 'home-view-marker';

function getMain() {
  return document.getElementById('main');
}

// spec-v74: the "Skip to content" link targets #main, but this is a hash-routed
// SPA -- a bare href="#main" sets location.hash, the router reads route "main",
// finds no such tile, and calls restoreHome(). So on any tile the skip link
// ejected the user back to the home view (and focus landed on <body>, not the
// content) -- a WCAG 2.4.1 (Bypass Blocks) failure, worse than a no-op. Static
// pre-rendered pages don't load app.js, so their native #main anchor is fine;
// this handler scopes the fix to the SPA: move focus to the main landmark
// without touching the hash or the router.
function bindSkipLink() {
  const link = document.querySelector('.skip-link');
  if (!link) return;
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const main = getMain();
    if (!main) return;
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start', behavior: 'auto' });
  });
}

let homeViewSnapshot = null;

function captureHomeSnapshot() {
  const main = getMain();
  if (!main || homeViewSnapshot) return;
  homeViewSnapshot = main.cloneNode(true);
  homeViewSnapshot.id = HOME_VIEW_HTML_ID;
}

function restoreHome() {
  const main = getMain();
  if (!main || !homeViewSnapshot) return;
  clear(main);
  const fresh = homeViewSnapshot.cloneNode(true);
  while (fresh.firstChild) main.appendChild(fresh.firstChild);
  // The home view is restored from a cloned snapshot, so the hero combobox
  // loses its event listeners -- re-bind them. The clone ships an empty input.
  bindHeroSearch();
  homeFiles.bindHome();
  document.title = 'Sophie Well';
}

// spec-v2 section 4.3: hash-based calculator input state. After a tool body
// is rendered, populate inputs from `q=...` and start writing changes back.
function applyHashState(body) {
  const landed = new Set();
  const { state } = parseHash(window.location.hash);
  if (!state || Object.keys(state).length === 0) return landed;
  for (const [k, v] of Object.entries(state)) {
    const node = body.querySelector(`#${CSS.escape(k)}`) || document.getElementById(k);
    if (!node) continue;
    // Assigning a <select> a value none of its options carries deselects EVERY
    // option, leaving the field blank while the tile computes on an empty
    // string. helsinki-ct-score renders "Mass lesion type" as a 0/2/-3 select
    // that the field registry describes as a plain number, so a stated 5 wiped
    // it -- and the tile still printed a score. Leave the field at its own
    // default: an untouched field is a question that can still be answered.
    if (node.tagName === 'SELECT' && ![...node.options].some((o) => o.value === String(v))) continue;
    landed.add(k);
    if (node.tagName === 'SELECT') node.value = v;
    else if (node.type === 'checkbox') node.checked = v === '1' || v === 'true';
    else node.value = v;
    // Dispatch BOTH events, the way applyExample already does. Renderers are
    // split on which one they listen to, and picking one by element type meant
    // a tile wired to `input` never recomputed after a select was restored: a
    // shared Cockcroft-Gault link with sex=F rendered the male number, because
    // the last compute ran before the select was set. Pre-existing, and it hit
    // every deep link with a select on an input-wired tile.
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
  }
  return landed;
}

function trackHashState(body) {
  // Coalesce bursts of input/change events into a single replaceState call.
  // Restoration helpers (applyHashState, applyExample) dispatch one event per
  // field, which on a multi-field tile would otherwise produce N replaceState
  // calls back-to-back. WebKit caps replaceState at 100 calls per 10 seconds
  // across the page, so an unthrottled writer trips the limit when a test
  // walks every tool route in sequence. Also no-op when the produced hash
  // already matches the current one to avoid redundant history churn.
  let scheduled = false;
  const writeState = () => {
    if (scheduled) return;
    scheduled = true;
    const flush = () => {
      scheduled = false;
      const state = {};
      body.querySelectorAll('input, select, textarea').forEach((node) => {
        if (!node.id) return;
        // Skip ephemeral pieces (search boxes inside lookup tools, the bill
        // textarea, free-text fields with no semantic meaning), a file input
        // (its value is a fake path that cannot be restored), and a field
        // private (marked data-private, or labelled with a person's name, ID,
        // birth date or contact; lib/private-fields.js): a name or member ID
        // typed into a letter must never land in a link someone shares.
        if (node.tagName === 'TEXTAREA' || node.type === 'file' || isPrivateField(node)) return;
        if (node.type === 'checkbox') {
          if (node.checked) state[node.id] = '1';
        } else if (node.value !== '' && node.value != null) {
          state[node.id] = String(node.value);
        }
      });
      const nextHash = patchHash({ state });
      if (nextHash !== window.location.hash) {
        window.history.replaceState(null, '', nextHash);
      }
    };
    if (typeof queueMicrotask === 'function') queueMicrotask(flush);
    else Promise.resolve().then(flush);
  };
  body.addEventListener('input', writeState);
  body.addEventListener('change', writeState);
}

// Append `str` to `parent`, turning any bare https:// URL it contains into
// a real clickable, privacy-safe anchor. The text is author-controlled
// (lib/meta.js citation strings), not user input, and every anchor is built
// with createElement + textContent (no raw-markup assignment) so the strict
// CSP and no-XSS posture hold. rel="noopener noreferrer" + the global
// no-referrer meta keep the outbound click from leaking where the reader
// came from.
function appendLinkified(parent, str) {
  const re = /https?:\/\/[^\s)]+/g;
  let last = 0;
  let m;
  while ((m = re.exec(str)) !== null) {
    if (m.index > last) parent.appendChild(document.createTextNode(str.slice(last, m.index)));
    // Trailing sentence punctuation should stay as text, not part of the URL.
    let url = m[0];
    let trail = '';
    while (url && /[.,;]$/.test(url)) { trail = url.slice(-1) + trail; url = url.slice(0, -1); }
    parent.appendChild(el('a', {
      class: 'citation-inline-link', href: url, target: '_blank', rel: 'noopener noreferrer', text: url,
    }));
    if (trail) parent.appendChild(document.createTextNode(trail));
    last = m.index + m[0].length;
  }
  if (last < str.length) parent.appendChild(document.createTextNode(str.slice(last)));
}

// spec-v9 §3.2: the meta block renders the shared calculation explanation
// below the tool body. It carries the method, citation, and dataset stamp
// (when present), a "Reset to example" link (when an example is defined),
// The one name for the collapsed proof control. `scripts/build-tool-pages.mjs`
// writes the same string into every pre-rendered page, and
// `scripts/check-page-copy.mjs` holds all three -- the app, the static pages,
// and the sentence in the README that tells a reader where to click -- to it.
export const PROOF_SUMMARY = 'How this is calculated';

// and the universal "Copy all" affordance.
// isHttpUrl(v) -> bool. A dataset manifest's `sourceUrl` becomes an href, so a
// value that is not an absolute http(s) URL must never be linked (spec-v1003).
function isHttpUrl(v) {
  if (typeof v !== 'string' || /\s/.test(v)) return false;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch { return false; }
}

function renderMetaBlock(util) {
  const meta = META[util.id];
  if (!meta) return null;
  const block = el('section', { class: 'tool-meta', 'aria-label': 'Calculation details' });

  // Method and proof are collapsed by default: they make the number
  // trustworthy, but are not needed in front of the reader to use the tool.
  // Every word remains on the page for search and "find in page".
  const proof = el('details', { class: 'tool-proof' });
  proof.appendChild(el('summary', { text: PROOF_SUMMARY }));

  // Method and proof answer one question, so move any live derivation sections
  // into this disclosure before the citation. References held by the input
  // update handlers remain valid after these nodes move.
  const toolBody = document.getElementById('tool-body');
  if (toolBody) {
    for (const derivation of Array.from(toolBody.querySelectorAll('.tile-derivation'))) {
      proof.appendChild(derivation);
    }
  }

  if (meta.citation) {
    // Inline + detailed citation, with links where possible: bare URLs in
    // the citation text become clickable, and an optional structured
    // `citationUrl` (a permanent DOI or the publisher's canonical page)
    // renders as an explicit "Read the source" link after the reference.
    const p = el('p', { class: 'citation' });
    p.appendChild(el('span', { class: 'citation-label', text: 'Citation:' }));
    const citationCopy = el('span', { class: 'citation-copy' });
    appendLinkified(citationCopy, meta.citation);
    if (meta.citationUrl) {
      // spec-v943: eight sources are a book chapter, a meeting abstract or a
      // pre-1946 paper that no index carries, so the only pointer is a search.
      // Say so: "Read the source" would promise a paper the link cannot open.
      const isSearch = /[?&](term|q|query|search)=/.test(meta.citationUrl);
      citationCopy.appendChild(document.createTextNode(' '));
      citationCopy.appendChild(el('a', {
        class: 'citation-link',
        href: meta.citationUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        text: isSearch ? 'Search PubMed for this source ↗' : 'Read the source ↗',
      }));
    } else if (Array.isArray(meta.citationUrls) && meta.citationUrls.length) {
      // spec-v942: a citation that names two or more papers gets one labelled
      // link per paper, so the reader can tell which one each link opens.
      citationCopy.appendChild(document.createTextNode(' Read the sources: '));
      meta.citationUrls.forEach((entry, i) => {
        if (i) citationCopy.appendChild(document.createTextNode(', '));
        citationCopy.appendChild(el('a', {
          class: 'citation-link',
          href: entry.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          text: `${entry.label} ↗`,
        }));
      });
    }
    p.appendChild(citationCopy);
    proof.appendChild(p);
  }

  // spec-v11 §5: optional per-band `interpretation` block. Renders below
  // the citation under a mandatory "Per source:" header so every word
  // shown is the source's, not Sophie's.
  if (meta.interpretation && Array.isArray(meta.interpretation.bands) && meta.interpretation.bands.length) {
    const interp = el('div', { class: 'interpretation', 'aria-label': 'Interpretation per source' });
    interp.appendChild(el('p', { class: 'interpretation-header', text: 'Interpretation (per source)' }));
    const list = el('ul', { class: 'interpretation-bands' });
    for (const band of meta.interpretation.bands) {
      if (!band || !band.range || !band.text) continue;
      const item = el('li', { class: 'interpretation-band' });
      item.appendChild(el('span', { class: 'interpretation-range', text: String(band.range) }));
      item.appendChild(el('span', { class: 'interpretation-text', text: String(band.text) }));
      list.appendChild(item);
    }
    interp.appendChild(list);
    proof.appendChild(interp);
  }

  // spec-v62 §2 A2: optional source-anchored "next step" (action) block. Renders
  // beneath interpretation under its own "Recommended next step (per source):"
  // header. Every line is the governing publication's verbatim recommendation
  // (never an order Sophie generates), with the source named below.
  if (meta.actions && Array.isArray(meta.actions.bands) && meta.actions.bands.length) {
    const actions = el('div', { class: 'actions', 'aria-label': 'Recommended next step per source' });
    actions.appendChild(el('p', { class: 'actions-header', text: 'Recommended next step (per source):' }));
    const alist = el('ul', { class: 'actions-bands' });
    for (const band of meta.actions.bands) {
      if (!band || !band.range || !band.step) continue;
      const item = el('li', { class: 'actions-band' });
      item.appendChild(el('span', { class: 'actions-range', text: String(band.range) }));
      item.appendChild(el('span', { class: 'actions-text', text: String(band.step) }));
      alist.appendChild(item);
    }
    actions.appendChild(alist);
    if (meta.actions.source) actions.appendChild(el('p', { class: 'actions-source muted', text: `Source: ${meta.actions.source}` }));
    proof.appendChild(actions);
  }

  if (meta.source) {
    const stamp = el('p', { class: 'source-stamp', text: `Source: ${meta.source.label} (loading version...)` });
    proof.appendChild(stamp);
    fetchJson(`data/${meta.source.dataset}/manifest.json`).then((m) => {
      // When the dataset manifest carries a sourceUrl, make the label a
      // clickable link so the citation points at its primary source.
      //
      // spec-v1003: it must actually BE a URL. Eleven manifests carried a
      // sentence there -- "FDA labels via DailyMed", "standard nutrition
      // references" -- and this rendered it as an href, so seven live tiles
      // sent a reader to sophiewell.com/FDA%20labels%20via%20DailyMed in a new
      // tab. The comment above used to say "verified by the data pipeline";
      // nothing verified it. The `else` branch renders the label as plain text,
      // which is the right answer when there is no page to point at.
      clear(stamp);
      stamp.appendChild(document.createTextNode('Source: '));
      if (m && isHttpUrl(m.sourceUrl)) {
        stamp.appendChild(el('a', {
          class: 'source-link', href: m.sourceUrl, target: '_blank', rel: 'noopener noreferrer', text: meta.source.label,
        }));
      } else {
        stamp.appendChild(document.createTextNode(meta.source.label));
      }
      // spec-v1622: this used to append ", fetched <date>" -- the date of the
      // last weekly run, printed under hand-written data nobody fetched.
      if (m) {
        const st = datasetStatus(m);
        stamp.appendChild(document.createTextNode(`. ${stampDetail(m, st)}`));
        if (st.status === 'expired') stamp.classList.add('warn');
      }
    }).catch(() => {
      stamp.textContent = `Source: ${meta.source.label}`;
    });
  }

  // Only mount the proof block if it actually collected something (the
  // <summary> alone is always there, so check for a second child).
  if (proof.children.length > 1) block.appendChild(proof);

  if (meta.example) {
    const link = el('a', {
      href: '#',
      class: 'example-reset',
      text: 'Reset to example',
      'aria-label': 'Reset inputs to the example values',
    });
    const note = el('span', { class: 'example-expected muted' });
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const body = document.getElementById('tool-body');
      // spec-v1951: the hint only ever moved toward "N fields still hold example values, not
      // yours" and never back, and it took itself away once every example field was edited. After
      // a reset the whole form is the example again, so it says that, fresh.
      const oldHint = body && body.querySelector('.example-hint');
      if (oldHint) (oldHint._teardown || (() => oldHint.remove()))();
      // spec-v1953: a tool filled from a health record keeps its values out of the URL and says
      // "Links aren't made from file values." After a reset no file value is left on the page, yet
      // that line stayed and the link never came back. Put the button back and start tracking the
      // form in the URL, before the example lands so its values are what the link carries.
      const rec = body && body._fromRecord;
      if (rec) {
        body._fromRecord = null;
        if (rec.copyLink && rec.noLink.isConnected) rec.noLink.replaceWith(rec.copyLink);
        trackHashState(body);
      }
      restoreNonExampleDefaults(body, meta.example.fields || {});
      applyExample(util);
      showExampleHint(body, meta.example.fields || null);
      note.textContent = ` Expected: ${meta.example.expected}`;
    });
    block.appendChild(el('p', { class: 'example-row' }, [link, note]));
  }

  // spec-v61 §2 A2: related-tool linking. `META[id].related` lists sibling
  // tile ids; render each that resolves to a real, in-catalog tile as a hash
  // link so a nurse on `wells-pe` is one click from `perc` / `pesi`. Unknown
  // ids are silently skipped (the related-tools unit test pins that every
  // declared id resolves, so this is defensive, not a feature).
  // spec-v940: ...and when nothing is curated, the shortlist the tool page has
  // shown all along. 102 tiles rendered no related-tools line here while
  // /tools/<id>/ offered four -- `abg` sent a reader nowhere on this surface and
  // to airway resistance, auto-PEEP, CPIS and cuff leak on the other. Curation
  // still wins; this only runs when there is nothing curated to show.
  const curated = Array.isArray(meta.related) ? meta.related : [];
  const relatedIds = curated.some((rid) => UTILITIES.some((u) => u.id === rid))
    ? curated
    : relatedFill(util.id);
  if (relatedIds.length) {
    const seen = new Set();
    const links = [];
    for (const rid of relatedIds) {
      if (rid === util.id || seen.has(rid)) continue;
      const target = UTILITIES.find((u) => u.id === rid);
      if (!target) continue;
      seen.add(rid);
      const a = el('a', { class: 'related-link', href: `#${rid}`, text: target.name });
      links.push(el('li', { class: 'related-item' }, [a]));
    }
    if (links.length) {
      const rel = el('nav', { class: 'related-tools', 'aria-label': 'Related tools' });
      rel.appendChild(el('p', { class: 'related-header', text: 'Related tools:' }));
      rel.appendChild(el('ul', { class: 'related-list' }, links));
      block.appendChild(rel);
    }
  }

  // spec-v2 section 3.2: a single "Copy all" button that grabs whatever the
  // results region currently shows. Per-result copy buttons live in the
  // utility renderers; this is the universal fallback. spec-v61 §2 A5: a
  // sibling "Copy link" button copies the deep link (hash-state already
  // encodes the inputs), so a populated calculation can be handed to a
  // colleague. No new persistence, no network.
  const copyLive = el('span', { class: 'copy-live visually-hidden', 'aria-live': 'polite', role: 'status' });
  const copyAllBtn = copyButton(() => {
    const res = document.getElementById('q-results') || document.getElementById('tool-body');
    if (!res) return '';
    // spec-v1956: buttons are controls, not part of the result. Each tool's own "Copy results" sits inside
    // the region on a line of its own, so 2,061 tools pasted it into the middle of what they handed on:
    // "TOTAL: 5 Copy results Contributors: ...". A line that is nothing but a button's label is dropped;
    // the page itself is not touched.
    const labels = new Set([...res.querySelectorAll('button')].map((b) => (b.innerText || b.textContent || '').trim()).filter(Boolean));
    let text = (res.innerText || res.textContent || '').split('\n').filter((line) => !labels.has(line.trim())).join('\n');
    text = text.replace(/\n{3,}/g, '\n\n').trim();
    // spec-v1897: innerText is what is RENDERED, and a closed <details> renders only its summary -- so the
    // receipt copied as the bare word "Receipt", with the dataset edition, the build and the result hash
    // left behind. views/receipt.js says the receipt is there "so it can be shown to someone else and
    // checked", and Copy all is how it gets shown to someone else. Other collapsed blocks are reference
    // tables ("The values plotted", "The 28 codes and their default strengths") and are left collapsed;
    // this is about provenance travelling with the number it vouches for.
    for (const det of res.querySelectorAll('details.receipt:not([open])')) {
      const body = [...det.children].filter((c) => c.tagName !== 'SUMMARY').map((c) => c.textContent.trim()).filter(Boolean);
      if (body.length) text += `\n${body.join('\n')}`;
    }
    return text;
  }, { label: 'Copy all', live: copyLive });
  const copyLinkBtn = copyButton(() => location.href, { label: 'Copy link', live: copyLive });
  block.appendChild(el('p', { class: 'copy-row' }, [copyAllBtn, copyLinkBtn, copyLive]));

  return block.children.length ? block : null;
}

// spec-v9 §3.3: fill a tile's inputs from META[id].example. Returns the set
// of input IDs that were filled so callers can avoid clobbering values that
// hash-state already set.
// spec-v1947: "Reset to example" wrote only the example's own fields, so anything the reader had
// filled that the example leaves blank survived it. Geneva with both chest-film boxes ticked reset to
// a score of 16 directly under "Expected: ... score 14". Every other field goes back to the value it
// was rendered with (snapshotted when the tile mounts, else the markup's defaults), so
// the form after a reset is the example and nothing else. A `-unit` select of an example field is
// left to applyExample, which resets it to canonical.
const FIELD_DEFAULTS = new WeakMap();
function snapshotFieldDefaults(body) {
  if (!body) return;
  body.querySelectorAll('input, select, textarea').forEach((node) => {
    FIELD_DEFAULTS.set(node, { value: node.value, checked: node.checked, index: node.selectedIndex });
  });
}

function restoreNonExampleDefaults(body, fields) {
  if (!body) return;
  body.querySelectorAll('input, select, textarea').forEach((node) => {
    if (!node.id || node.type === 'file' || node.type === 'hidden' || node.type === 'button') return;
    if (Object.prototype.hasOwnProperty.call(fields, node.id)) return;
    if (node.id.endsWith('-unit') && Object.prototype.hasOwnProperty.call(fields, node.id.slice(0, -5))) return;
    // The render-time snapshot when there is one; a row added since (a picklist built by a fetch, a
    // line the reader added) falls back to the markup's own defaults.
    const snap = FIELD_DEFAULTS.get(node);
    let changed = false;
    if (node.type === 'checkbox' || node.type === 'radio') {
      const want = snap ? snap.checked : node.defaultChecked;
      if (node.checked !== want) { node.checked = want; changed = true; }
    } else if (node.tagName === 'SELECT') {
      const opts = [...node.options];
      const def = opts.findIndex((o) => o.defaultSelected);
      const idx = snap && snap.index >= 0 && snap.index < opts.length ? snap.index : (def >= 0 ? def : 0);
      if (opts.length && node.selectedIndex !== idx) { node.selectedIndex = idx; changed = true; }
    } else {
      const want = snap ? snap.value : node.defaultValue;
      if (node.value !== want) { node.value = want; changed = true; }
    }
    if (!changed) return;
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function applyExample(util, { skip } = {}) {
  const meta = META[util.id];
  if (!meta || !meta.example || !meta.example.fields) return new Set();
  // spec-v283: unit-toggle selects pre-select the US-customary option (lb,
  // in, °F), but example values are documented in the canonical unit
  // (option 0, the identity converter). Before filling, reset each
  // example-covered field's unit select back to canonical so the example
  // reproduces byte-identically. Skipped deep-link ids keep the unit the user
  // chose, and an explicit `*-unit` key in
  // example.fields still wins because the fill loop below runs after the
  // reset. Only unitField selects are touched - their option 0 carries the
  // identity `_toCanonical`; bespoke selects (dose-unit pickers) do not.
  for (const id of Object.keys(meta.example.fields)) {
    const sel = document.getElementById(`${id}-unit`);
    if (!sel || sel.tagName !== 'SELECT' || sel.selectedIndex === 0) continue;
    if (!sel.options[0] || typeof sel.options[0]._toCanonical !== 'function') continue;
    if (skip && skip.has(sel.id)) continue;
    sel.selectedIndex = 0;
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const filled = new Set();
  for (const [id, value] of Object.entries(meta.example.fields)) {
    if (skip && skip.has(id)) continue;
    const node = document.getElementById(id);
    if (!node) continue;
    if (node.tagName === 'SELECT') node.value = value;
    else if (node.type === 'checkbox') node.checked = value === '1' || value === true || value === 'true';
    else node.value = value;
    // Dispatch both 'input' and 'change' so renderers wired to either
    // event re-run. Several renderers listen only to one or the other.
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
    filled.add(id);
  }
  return filled;
}

// Five tiles load their picklist over the network -- opioid-mme, steroid-equiv,
// benzo-equiv, vasopressor, lab-interpret -- and build their rows
// and options only once the fetch resolves. applyExample runs in a microtask
// long before that, so its `select.value = 'prednisone'` landed on a select
// with no options and was dropped, and on opioid-mme the whole row did not
// exist yet. All of them then rendered nothing at all while the page above them
// said "These are example values. Replace them with your own." and the
// /tools/<id>/ page stated a result nobody could reproduce.
//
// So the fill retries. Whatever did not take is re-applied when the tile
// mutates, which is exactly when the fetch lands, and the watch stops as soon
// as everything has taken -- or after a bounded wait, so a tile that is
// offline does not keep an observer alive. One hook here rather than a
// load-order contract six views would each have to keep.
//
// The watch also has to survive a *clobber*: rvu-payment's locality select is
// built with one option ("Enter GPCI by hand"), which the example picks, and
// then the locality file lands and the select re-selects its first row. So the
// re-apply is not one-shot -- it runs on every mutation until the reader
// touches something themselves, which is the only point at which overwriting a
// field would be wrong.
const EXAMPLE_RETRY_MS = 8000;
const EXAMPLE_RETRY_MAX = 40;

// The same watch covers a deep link, for the same reason and with worse
// consequences: a shared /#steroid-equiv link carries st-from=prednisone, the
// select has no options when the restore runs, and the tile settled on
// hydrocortisone and rendered nothing at all. Four tiles answered a link to
// themselves with a blank result region.
//
// A value has "taken" when the field holds it. A select with no options yet is
// a tile still building; a select whose options exist and do not carry the
// value never will, which applyHashState treats as settled rather than
// retrying forever.
function valueTook(id, value) {
  const node = document.getElementById(id);
  if (!node) return false;
  // spec-v1954: a box "took" when it is in the state asked for, not merely because it exists. Read as
  // taken on sight, a box built after a fetch (field-triage) never got its example tick: the watcher saw
  // nothing outstanding and stood down, and the tool opened on "Closest appropriate facility" directly
  // above "Expected: Highest-level trauma center".
  if (node.type === 'checkbox') return node.checked === (value === '1' || value === true || value === 'true');
  if (node.tagName === 'SELECT') {
    if (!node.options.length) return false;
    if (![...node.options].some((o) => o.value === String(value))) return true;
  }
  return String(node.value) === String(value);
}
// The watcher both entry points share. `fields` is the example's, or empty
// when the reader's own question filled the tile -- there the example must not
// run at all, not even to reset a unit select: applyExample's canonical-unit
// reset keys off `<id>-unit`, which no `skip` set of field ids covers, and it
// turned "What is the weight in lb?" into "in kg?".
function watchRestore(body, fields, skip, onRetry) {
  const outstanding = () => {
    const { state } = parseHash(window.location.hash);
    const pairs = [...Object.entries(state || {})];
    for (const [id, v] of Object.entries(fields)) {
      if (!(skip && skip.has(id))) pairs.push([id, v]);
    }
    return pairs.filter(([id, v]) => !valueTook(id, v));
  };
  let retries = 0;
  let applying = false;
  const observer = new MutationObserver(() => {
    if (!outstanding().length || retries >= EXAMPLE_RETRY_MAX) return;
    retries += 1;
    applying = true;
    try { onRetry(); } finally { applying = false; }
  });
  const stop = () => observer.disconnect();
  // Anyone but the restore touching a field ends the watch, so a value the
  // reader has just entered is never overwritten by the example.
  //
  // Told apart by a flag around the restore's own dispatch, not by
  // `event.isTrusted`: a driven browser fills a field and picks an option with
  // untrusted events, so an isTrusted test reads a whole test suite -- and any
  // scripted interaction -- as if nobody had touched anything. It reset the
  // unit selects under a reader who had just chosen lb and inches, and
  // answered "BMI: 50.4" for a 154 lb adult.
  const onEdit = () => { if (!applying) stop(); };
  body.addEventListener('input', onEdit, true);
  body.addEventListener('change', onEdit, true);
  observer.observe(body, { childList: true, subtree: true });
  setTimeout(stop, EXAMPLE_RETRY_MS);
}

function applyExampleWhenReady(util, body, opts = {}) {
  const filled = applyExample(util, opts);
  if (!body) return filled;
  const fields = (META[util.id]?.example?.fields) || {};
  watchRestore(body, fields, opts.skip, () => { applyHashState(body); applyExample(util, opts); });
  return filled;
}

// The deep-link half on its own, for the tile the reader's own question
// filled: its shared values still have to survive a picklist built by a fetch.
function applyHashStateWhenReady(body) {
  if (!body) return;
  watchRestore(body, {}, null, () => applyHashState(body));
}

// spec-v752: move the tile's result region to the top of the tool body, so the
// page reads answer -> inputs -> proof. Fails quiet: a tile whose renderer does
// not use the #q-results convention (group-a, pa-lint) is left exactly as it
// was, and a region already in first position is not touched.
function hoistResults(body) {
  const results = body.querySelector('#q-results');
  if (!results) return;
  // The ask card outranks the answer. When spec-v755 is asking for a missing
  // value there is no answer yet, and the card's own rule hides the region --
  // but that rule is a sibling selector, so the region has to stay AFTER the
  // card for it to bite. Hoisting past the card left a tile rendering a
  // confident "0 mL/min" above the question asking for the value it needs.
  const ask = body.querySelector(':scope > .ask-card');
  const target = ask ? ask.nextElementSibling : body.firstElementChild;
  if (target === results) return;
  body.insertBefore(results, target);
}


// spec-v752: the one sentence that survives from the old example lede. The
// pre-rendered /tools/<id>/ page says the same thing in the same words --
// scripts/check-page-copy.mjs holds both to this string, the way it already
// holds PROOF_SUMMARY.
export const EXAMPLE_HINT_TEXT = 'These are example values. Replace them with your own.';

// spec-v1008: the sentence for a form the reader has started to make their own
// while some of the example's values are still sitting in it. It keeps the words
// "example values" so a reader scanning for them, and the check that holds this
// text, both still find it.
export const EXAMPLE_PARTIAL_TEXT = (n) => `${n} field${n === 1 ? '' : 's'} below `
  + `${n === 1 ? 'still holds an example value' : 'still hold example values'}, not yours. `
  + `Replace ${n === 1 ? 'it' : 'them'} before reading the answer.`;

// Render the example hint between the answer and the fields, and take it away
// once the values on screen are the reader's own. Attached after applyExample has
// finished dispatching its own input events, so the hint does not remove itself
// on arrival.
//
// spec-v1008: "the reader's own" is per FIELD, not per tile. This used to drop
// the whole sentence on the first edit anywhere in the form -- "after the first
// keystroke the values are theirs, not ours" -- which is true of the field they
// touched and false of every field they did not. On NIHSS, whose 13 items are
// RANGE SLIDERS and so cannot be cleared, a reader who scored one item as 3 on
// their own patient was shown "NIHSS total: 8" with the banner gone: five of
// those points were the example patient's deficits, and nothing on screen said
// so. It is the same mixing spec-v754 caught on the query-prefill path, on the
// path a reader takes by hand. The per-field pattern next door in
// markAutofilled is the one that was right.
//
// A field counts as the reader's when its value no longer matches what the
// example put there, which is also why a re-apply from watchRestore cannot clear
// the sentence by dispatching its own events.
function showExampleHint(body, exampleFields = null) {
  if (!body || body.querySelector('.example-hint')) return;
  const hint = el('p', { class: 'example-hint', text: EXAMPLE_HINT_TEXT });
  const results = body.querySelector('#q-results');
  if (results && results.nextSibling) body.insertBefore(hint, results.nextSibling);
  else if (results) body.appendChild(hint);
  else body.insertBefore(hint, body.firstChild);

  const seeded = [];
  for (const [id, value] of Object.entries(exampleFields || {})) {
    const node = body.querySelector(`#${CSS.escape(id)}`);
    if (node) seeded.push([node, value]);
  }
  const stillExample = () => seeded.filter(([node, value]) => (node.type === 'checkbox'
    ? node.checked === (value === '1' || value === true || value === 'true')
    : String(node.value) === String(value))).length;

  const onEdit = () => {
    // No seeded field we can find is the old behavior's case, and dropping the
    // sentence on the first edit is the honest answer there: nothing is left to
    // describe.
    const left = seeded.length ? stillExample() : 0;
    if (!left) {
      hint.remove();
      body.removeEventListener('input', onEdit, true);
      body.removeEventListener('change', onEdit, true);
      return;
    }
    // The reader has started, and some of the example is still in the form --
    // including when what they edited was a field the example never seeded,
    // which is the NIHSS case. "These are example values" is no longer true of
    // the whole form, so say how much of it is still ours.
    //
    // Only ever WRITE a text that differs. Assigning the same string still
    // replaces the text node, and a childList mutation inside the tool body is
    // exactly what watchRestore's observer is listening for: it re-applies the
    // example, whose own dispatched input events land back here, which wrote the
    // text again. That loop burned the 40-mutation retry budget in milliseconds,
    // and the three tiles that build their picklist from a fetch --
    // steroid-equiv, benzo-equiv, vasopressor -- had their retry spent before
    // the network answered, so they opened without their example at all. CI's
    // example-fills sweep caught it; nothing I ran locally did.
    const next = EXAMPLE_PARTIAL_TEXT(left);
    if (hint.textContent !== next) hint.textContent = next;
  };
  body.addEventListener('input', onEdit, true);
  body.addEventListener('change', onEdit, true);
  // spec-v1951: Reset to example takes this hint down and puts a fresh one up.
  hint._teardown = () => {
    body.removeEventListener('input', onEdit, true);
    body.removeEventListener('change', onEdit, true);
    hint.remove();
  };
}

// spec-v1009: a number outside the range the field itself declares must not get a
// confident answer.
//
// 207 numeric inputs across 99 tiles carry a `max`, and roughly half the tiles
// enforce it -- "Enter a Glasgow Coma Scale total between 3 and 15", "Parent
// heights should be between 100 and 230 cm". The other half compute anyway,
// because `min`/`max` on an input are only enforced by a browser at form
// submission and these tiles never submit. Measured on the live pages, a heart
// rate of 3007 gave RABT a shock index of 30.07 and predicted a massive
// transfusion; an FiO2 of 1007% scored SNAPPE-II 101 of 162 as "high illness
// severity"; an age of 1307 gave SAPS II a 79.9% predicted hospital mortality;
// a D-dimer of 500007 sent PEGeD to CT pulmonary angiography; and an insulin
// bolus of 17 units/kg where the field allows 1 printed a dose.
//
// A transposed digit is the commonest data-entry error there is, so this is the
// likeliest way a reader gets a wrong number: not a wrong formula, a wrong key.
// The range is already declared on the field; the browser already knows the value
// violates it (`validity.rangeOverflow` / `rangeUnderflow`). All that was missing
// was saying so.
//
// One hook for every tile, above the answer rather than inside it -- `#q-results`
// is an aria-live region and this is not part of the reading. The answer stays on
// screen: a reader who meant 3007 and knows why should still see what it gives,
// and suppressing a renderer's output centrally would mean guessing which of 1704
// tiles can survive being told to render nothing.
export const RANGE_WARNING_CLASS = 'range-warning';

function fieldName(body, input) {
  const lab = body.querySelector(`label[for="${CSS.escape(input.id)}"]`);
  const text = (lab && lab.textContent) || input.getAttribute('aria-label') || input.id;
  return text.replace(/\s+/g, ' ').trim().replace(/[:*]\s*$/, '');
}

// spec-v1012: the ceiling every field has whether it says so or not. No quantity
// this site measures -- a lab value, a pressure, a dose, a count, a duration --
// reaches a billion in its own unit; the largest bound any tile declares is
// 100,000. A number past this is not an out-of-range measurement, it is a typo or
// a paste, and it is how exponent notation gets into an answer: a `type=number`
// input accepts "7e70" as a number, so a reader who types 7e in front of an
// existing 70 gets 7 x 10^70 and a renderer reads it out. Measured over the
// catalog, 87 of 1704 tiles echo a 1e308 straight into their answer -- "BMI:
// 2.28e+70 kg/m^2 (Obesity class III)", "Creatinine clearance:
// -6.8e+129 mL/min" -- while the gate whose first line is "The page never states
// a number that does not exist" passed, because 1e+308 is a number that exists.
const IMPLAUSIBLE_MAGNITUDE = 1e9;

function isImplausible(input) {
  if (input.value === '') return false;
  const n = Number(input.value);
  return Number.isFinite(n) && Math.abs(n) >= IMPLAUSIBLE_MAGNITUDE;
}

function rangeMessage(body, offenders) {
  const parts = offenders.map((input) => {
    const name = fieldName(body, input);
    const lo = input.getAttribute('min');
    const hi = input.getAttribute('max');
    if (isImplausible(input) && lo === null && hi === null) {
      return `${name} is ${input.value}, far beyond any value this tool can be measuring`;
    }
    const bounds = (lo !== null && hi !== null) ? `${lo} to ${hi}`
      : (hi !== null ? `no more than ${hi}` : `at least ${lo}`);
    return `${name} is ${input.value}, outside the ${bounds} this field accepts`;
  });
  // No claim about what the answer below did with it: roughly half these tiles
  // refuse an out-of-range value themselves and half compute from it, and a
  // sentence that guessed wrong either way would be worse than the plain fact.
  return `Check the highlighted ${offenders.length === 1 ? 'value' : 'values'}: `
    + `${parts.join('; ')}.`;
}

// spec-v1022: the id the offending inputs point at, so the sentence about a value
// is attached to the field it is about.
const RANGE_WARNING_ID = 'range-warning';

function watchDeclaredRanges(body) {
  if (!body) return;

  // spec-v1022: politeness and association, per docs/accessibility.md -- results
  // announce through a POLITE live region, and a validation message is tied to
  // its input with aria-describedby. spec-v1009 had shipped this as a
  // `role="alert"`, which is assertive: it interrupts a screen reader
  // mid-sentence, and did so again on every keystroke while a value stayed out
  // of range.
  //
  // spec-v1027: the element is created ON DEMAND again, as spec-v1009 had it.
  // spec-v1022 made it permanent and hidden, on the reasoning that a live region
  // must exist before its text changes -- but a node inserted WITH its text is
  // announced the same way `role="alert"` is, and keeping an empty paragraph
  // between the hoisted explanation and #q-results broke three suites that
  // assert what sits either side of the answer. The politeness and the
  // association were the fixes worth having; the permanence was not.
  let warning = null;

  const describe = (input, on) => {
    const current = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    const without = current.filter((t) => t !== RANGE_WARNING_ID);
    const next = on ? [...without, RANGE_WARNING_ID] : without;
    if (next.length) input.setAttribute('aria-describedby', next.join(' '));
    else input.removeAttribute('aria-describedby');
  };

  const check = () => {
    const offenders = [];
    for (const input of body.querySelectorAll('input[type="number"]')) {
      const bad = input.value !== '' && ((input.validity
        && (input.validity.rangeOverflow || input.validity.rangeUnderflow))
        // spec-v1012: and the ceiling that holds even where the field declares
        // nothing, which is where the exponent-notation answers came from.
        || isImplausible(input));
      if (bad) { offenders.push(input); input.setAttribute('aria-invalid', 'true'); }
      else input.removeAttribute('aria-invalid');
      describe(input, bad);
    }
    if (!offenders.length) {
      if (warning) { warning.remove(); warning = null; }
      return;
    }
    const text = rangeMessage(body, offenders);
    if (!warning) {
      warning = el('p', {
        id: RANGE_WARNING_ID, class: RANGE_WARNING_CLASS, 'aria-live': 'polite', text,
      });
      const results = body.querySelector('#q-results');
      if (results) body.insertBefore(warning, results);
      else body.insertBefore(warning, body.firstChild);
      return;
    }
    if (warning.textContent !== text) warning.textContent = text;
  };
  body.addEventListener('input', check, true);
  body.addEventListener('change', check, true);
  // A deep link or a prefill can arrive out of range without the reader typing.
  setTimeout(check, 0);
}

// spec-v754: put a field's unit select back on its canonical option, so a
// value expressed in canonical units is read as canonical units. Mirrors the
// reset in applyExample; only unitField selects are touched, identified by the
// identity converter their option 0 carries.
function resetUnitsToCanonical(keys) {
  for (const id of keys) {
    const sel = document.getElementById(`${id}-unit`);
    if (!sel || sel.tagName !== 'SELECT' || sel.selectedIndex === 0) continue;
    if (!sel.options[0] || typeof sel.options[0]._toCanonical !== 'function') continue;
    sel.selectedIndex = 0;
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

// spec-v754: mark every field the query filled, and drop the mark the moment
// the reader edits it.
//
// This is the verification affordance the whole design rests on: a number in a
// chat bubble has to be trusted, a number sitting above the four values it came
// from can be checked at a glance. It is not decoration -- if the extractor
// picked up the wrong figure, this is where a nurse sees it.
export const PROVENANCE_TEXT = 'from your question';

function markAutofilled(body, keys) {
  for (const key of keys) {
    const node = body.querySelector(`#${CSS.escape(key)}`);
    if (!node) continue;
    // A span, not a p.muted: collapseLongNotes folds direct p.muted children of
    // the tool body, and a caption is not an explanation to fold away.
    const tag = el('span', { class: 'field-provenance', text: PROVENANCE_TEXT });
    const anchor = node.closest('p, div, li, fieldset') || node;
    if (anchor.parentNode) anchor.appendChild(tag);
    dropOnEdit(node, tag);
  }
}

// A field's "where this value came from" caption is true only of the value it was put up for.
function dropOnEdit(node, tag) {
  const drop = () => {
    tag.remove();
    node.removeEventListener('input', drop);
    node.removeEventListener('change', drop);
  };
  node.addEventListener('input', drop);
  node.addEventListener('change', drop);
}

// spec-v755: the human name of a field, taken from what the page actually
// renders. A registry label is written for an agent and often carries its unit
// ("Age (years)"); a rendered <label> is what a nurse already reads next to the
// box. Strip the unit parenthetical either way -- the question asks what the
// value is, not what unit it is in.
function renderedLabel(body, dom) {
  const lab = body.querySelector(`label[for="${CSS.escape(dom)}"]`);
  const text = lab && lab.textContent ? lab.textContent : '';
  return text.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().replace(/[:*]\s*$/, '');
}

// What a field currently READS, not what it stores. A select holds `F` and
// shows "Female"; quoting the stored code back at the reader is the mistake
// that once printed `onevaso` on screen.
function renderedValue(body, dom) {
  const node = body.querySelector(`#${CSS.escape(dom)}`);
  if (!node) return null;
  if (node.tagName === 'SELECT') {
    const opt = node.selectedOptions && node.selectedOptions[0];
    return opt ? opt.textContent.trim() : node.value;
  }
  if (node.type === 'checkbox') return node.checked ? 'yes' : 'no';
  return node.value;
}

// The unit a field is currently expecting: the selected option of its unit
// toggle, or the parenthetical the label already carries ("Age (years)").
// Returns '' when the field has no unit, which is most of them.
function askUnit(body, dom) {
  const sel = document.getElementById(`${dom}-unit`);
  if (sel && sel.tagName === 'SELECT') {
    const opt = sel.selectedOptions && sel.selectedOptions[0];
    if (opt && opt.textContent.trim()) return opt.textContent.trim();
  }
  const lab = body.querySelector(`label[for="${CSS.escape(dom)}"]`);
  const m = lab && lab.textContent ? lab.textContent.match(/\(([^)]+)\)/) : null;
  return m ? m[1].trim() : '';
}

// spec-v760: prefill a rendered tile from its own DOM. Returns the filled keys,
// or null when nothing landed.
//
// Everything that makes the shard path safe is reused rather than reimplemented:
// readDomFields produces the same row shape, queryFill applies the same veto,
// negation, and threshold rules, and the values go in through the same event
// dispatch a reader's typing would.
function fillFromDom(body, query) {
  if (!body || !query) return null;
  let rows = [];
  try { rows = readDomFields(body); } catch { return null; }
  if (!rows.length) return null;

  let filled = {};
  let missing = [];
  try { ({ filled, missing } = queryFill(query, rows)); } catch { return null; }
  const keys = Object.keys(filled);
  if (!keys.length) return null;

  // Canonical units first, exactly as the shard path does before applyHashState
  // -- a value the reader said in kilograms must not be read as pounds.
  resetUnitsToCanonical(keys);

  const landed = [];
  for (const key of keys) {
    const node = body.querySelector(`#${CSS.escape(key)}`);
    if (!node) continue;
    const value = filled[key];
    // A <select> cannot hold a value none of its options carry -- assigning one
    // silently deselects EVERY option, so the field goes blank while the tile
    // computes on with an empty string. helsinki-ct-score renders its "Mass
    // lesion type" as a 0/2/-3 select, the field registry describes it as a
    // plain number, and a stated 5 wiped it. Leave the field alone instead: an
    // untouched field is a question the reader can still answer, a blanked one
    // looks answered and is not.
    if (node.tagName === 'SELECT' && ![...node.options].some((o) => o.value === String(value))) continue;
    landed.push(key);
    if (node.type === 'checkbox' || node.type === 'radio') node.checked = value === true || value === '1';
    else node.value = String(value);
    // Both events, for the same reason applyHashState dispatches both: views
    // are split on which one they listen to.
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // A value that could not land is not filled -- it is still missing, and the
  // ask card is what gets it answered.
  if (landed.length !== keys.length) {
    const asked = new Set(missing.map((f) => f.d));
    for (const row of rows) {
      if (!asked.has(row.d) && keys.includes(row.d) && !landed.includes(row.d)) missing.push(row);
    }
  }
  if (!landed.length) return null;

  markAutofilled(body, landed);
  if (missing.length) {
    const summary = landed
      .map((k) => {
        const name = renderedLabel(body, k);
        const value = renderedValue(body, k);
        return (name && value) ? `${name.toLowerCase()} ${value}` : null;
      })
      .filter(Boolean)
      .join(', ');
    const card = askCard(body, missing, summary);
    if (card) body.insertBefore(card, body.firstChild);
  }
  return landed;
}

// spec-v755: ask for the one thing the question did not say.
//
// A query that carries three of four values lands on a tile with three fields
// filled and one blank, and the reader has to work out which one is holding
// everything up. One question, in words, at the top of the page, is the
// difference between an assistant and a form.
//
// The question text comes from the RENDERED label, never from the field
// registry: registry labels are written for an agent reading a schema, and
// rendering them at a nurse has misfired before (a raw registry value once
// printed `onevaso` on screen). If there is no rendered label to quote, there
// is no card -- fail quiet.
function askCard(body, missing, filledSummary) {
  const dom = missing.find((k) => {
    const node = body.querySelector(`#${CSS.escape(k)}`);
    if (!node) return false;
    // A checkbox or a select needs its own control, not a text box. Where the
    // field has no sensible one-line answer, the field itself speaks better
    // than a card would.
    return node.tagName === 'INPUT' && node.type !== 'checkbox' && node.type !== 'radio';
  });
  if (!dom) return null;
  const node = body.querySelector(`#${CSS.escape(dom)}`);
  const labelText = renderedLabel(body, dom);
  if (!labelText) return null;

  // Ask in the unit the field is CURRENTLY showing, and say so. The weight box
  // pre-selects lb (spec-v283: US customary is the bedside happy path), so a
  // bare "What is the weight?" answered with 68 means 68 lb -- and silently
  // produced 17.69 mL/min where the reader meant 39. Naming the unit makes the
  // question answerable; changing the select under them would not.
  const unit = askUnit(body, dom);
  const question = unit
    ? `What is the ${labelText.toLowerCase()} in ${unit}?`
    : `What is the ${labelText.toLowerCase()}?`;

  const card = el('div', { class: 'ask-card' });
  // The question IS the label for the box below it. A real <label for> rather
  // than an aria-label: it is better for a screen reader (the visible text and
  // the accessible name are the same string, not two strings that can drift),
  // and scripts/a11y-check.mjs holds every dynamically created input to it.
  card.appendChild(el('label', { class: 'ask-q', for: 'ask-input', text: question }));
  if (filledSummary) card.appendChild(el('p', { class: 'ask-receipt', text: `Everything else is in: ${filledSummary}.` }));

  const field = el('input', {
    type: node.type === 'number' ? 'number' : 'text',
    class: 'ask-input',
    id: 'ask-input',
    autocomplete: 'off',
  });
  const submit = el('button', { type: 'submit', class: 'ask-go', text: 'Finish' });
  const form = el('form', { class: 'ask-form' }, [field, submit]);
  const finish = (e) => {
    if (e) e.preventDefault();
    const v = field.value.trim();
    if (!v) return;
    node.value = v;
    // The renderer's own handler listens on the input; without the event the
    // answer would land in the box and nothing would recompute.
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
    card.remove();
  };
  form.addEventListener('submit', finish);
  card.appendChild(form);

  // Filling the real field instead dismisses the card too. It is a shortcut,
  // never a gate: the whole tile stays live underneath it the entire time.
  const dismiss = () => { card.remove(); node.removeEventListener('input', dismiss); };
  node.addEventListener('input', dismiss);

  return card;
}

function renderToolView(util) {
  const main = getMain();
  if (!main) return;
  clear(main);

  // Breadcrumb (replaces the old "Back to tools" paragraph).
  const breadcrumbBack = el('button', {
    type: 'button',
    class: 'breadcrumb-back',
    'aria-label': 'Back to all tools',
    text: '← All tools',
  });
  breadcrumbBack.addEventListener('click', (e) => {
    e.preventDefault();
    location.hash = '#/';
  });
  const trail = el('span', { class: 'breadcrumb-trail' }, [
    el('span', { class: 'bc-group', text: GROUP_LABELS[util.group] || util.group }),
    el('span', { 'aria-hidden': 'true', text: ' / ' }),
    el('span', { class: 'bc-current', text: util.name }),
  ]);
  main.appendChild(el('div', { class: 'breadcrumb' }, [breadcrumbBack, trail]));

  // Use <section>, not <main>, so we don't nest a <main> inside <main id="main">
  // (HTML disallows multiple main landmarks; some screen readers also get
  // confused). The .content class still gets the encryptalotta panel chrome.
  const content = el('section', { class: 'content', 'aria-label': util.name });
  const title = el('h1', { text: util.name });
  const report = el('button', {
    type: 'button',
    class: 'report-trigger',
    text: 'Report a problem',
  });
  const titleRow = el('div', { class: 'tool-title-row' }, [title, report]);
  content.appendChild(titleRow);

  if (util.clinical && util.group !== 'I') {
    content.appendChild(
      el('p', { class: 'clinical-notice', role: 'note', text: CLINICAL_NOTICE_TEXT })
    );
  }

  // spec-v752: the worked example used to be stated up front -- "Example: CrCl
  // 39 mL/min. Replace the values below with your own." -- because the answer
  // was off-screen and a reader landing cold needed to know what the output
  // looked like. Now the live answer is the first thing on the page and the
  // example values are pre-filled, so that sentence printed the same number
  // twice, three lines apart. What is left is the part the answer cannot say
  // for itself: that these values are a demonstration, not someone's patient.
  // It renders under the answer (see EXAMPLE_HINT_TEXT below), not above it.
  const tileMeta = META[util.id];
  const hasExample = !!(tileMeta && tileMeta.example && tileMeta.example.expected);

  // spec-v9 §3.2: tile regions render in the order title -> description ->
  // inputs -> references. The meta block (References) is appended *after*
  // the tool body, not above it.
  const body = el('div', { id: 'tool-body', class: 'tool-body' });
  content.appendChild(body);

  // One shared mount covers every current tool and every future tool that
  // enters through renderToolView. The reporting client and Turnstile load
  // only after this deliberate click, so ordinary tool use remains local.
  report.addEventListener('click', () => {
    report.disabled = true;
    import('./report-feedback.js').then((module) => {
      if (!report.isConnected) return;
      report.disabled = false;
      const outputRegion = body.querySelector('#q-results')
        || body.querySelector('.tool-output, [aria-label="Output"], [aria-live="polite"]')
        || body;
      return module.openReportDialog({
        tool: util,
        inputRegion: body,
        outputRegion,
        trigger: report,
        host: content,
      });
    }).catch(() => {
      if (!report.isConnected) return;
      report.disabled = false;
      report.textContent = 'Reporting unavailable';
    });
  });

  // Attach to the live DOM before invoking the renderer. Several renderers
  // call document.getElementById on inputs they just appended, which only
  // works once `body` is part of the document.
  main.appendChild(content);

  // spec-v1628 section 1: an older tool whose FDA label is superseded or past review shows no answer.
  const gate = labelGate(util.id, new Date());
  const renderer = gate
    ? (root) => root.appendChild(el('div', { id: 'q-results', 'aria-live': 'polite' }, [
      el('p', { class: 'warn', text: gate.message }),
      ...gate.withheld.map((w) => el('p', {}, [el('a', { href: w.url, target: '_blank', rel: 'noreferrer', text: `Current label on DailyMed (${w.edition.replace(/^version \d+ of the /, '').replace(/ label \(.*$/, '')})` })])),
    ]))
    : RENDERERS[util.id];
  if (renderer) {
    try {
      renderer(body);
      // Move the tile's static explanation out of its own live results region
      // before folding. `wire()` runs the first compute synchronously inside
      // the renderer, so by now the paragraph is already there. Done here for
      // the same reason as the fold below: the rule is about how the page
      // reads, not about what any one tile means.
      hoistIntroNote(body);
      // Fold the long explanation paragraphs the renderer just wrote. Done
      // here, once, rather than in 600-odd view files: the rule is about how
      // the page reads, not about what any one tile means.
      collapseLongNotes(body);
      // ... and fold the ones that say what a paragraph above them already
      // said. Two hands wrote each tile's explanation -- the renderer's intro
      // above the fields, and the `NOTE` constant hoisted out of the results
      // region below them -- so 583 tiles printed the same paragraph twice,
      // paraphrased rather than repeated, which is why the verbatim pass never
      // caught it. The later one folds into its own disclosure; nothing is
      // deleted.
      foldRestatedNote(body);
      // The answer states itself once. Runs after the hoist, so the static
      // explanation is already out of the live region and cannot be mistaken
      // for the computed line the heading duplicates.
      mergeRepeatedAnswer(body);
      // Last of the region passes: a result the page cannot mean is refused
      // outright, so nothing above has to reason about it.
      guardNonFinite(body);
      dropDuplicateNotice(content, body);
      // spec-v752: the answer moves above the fields. Renderers append their
      // result region last because that is the order the page is built in, not
      // the order it is read in -- on a 16-field tile that puts the number a
      // screen and a half down, which is the wrong place for the one thing the
      // reader came for. Done here, once, for all 626 views that use the
      // #q-results convention; the two that don't are left alone.
      //
      // Runs LAST of the three passes, and the order matters. hoistIntroNote
      // has already lifted the tile's static explanation out of the live region
      // and parked it immediately before #q-results; collapseLongNotes has
      // folded it. Moving #q-results to the front then leaves the page reading
      // answer -> inputs -> explanation -> proof, which is the order a reader
      // needs. Doing it earlier would move the region out from under the note
      // hoist and land the explanation above the answer.
      //
      // Also before applyHashState/applyExample fire in their microtask, so the
      // live region is moved while it is still empty and a screen reader never
      // hears its contents announced twice.
      hoistResults(body);
      // spec-v9 §3.3: pre-fill META[id].example after the renderer mounts,
      // but let URL-hash state win (deep links keep their values).
      Promise.resolve().then(() => {
        // spec-v1947: what each field held as rendered, before a record, a link or the example
        // lands -- "Reset to example" puts every field the example does not cover back to this.
        snapshotFieldDefaults(body);
        // spec-v1624: a record fills this tool from memory. Its values never
        // reach the URL: hash tracking stays off for this view, the example is
        // not applied, and each filled field says it came from the file.
        const fromRecord = recordFill && recordFill.tileId === util.id ? recordFill : null;
        recordFill = null;
        if (fromRecord) {
          fillFields(body, fromRecord.values);
          for (const dom of Object.keys(fromRecord.values)) {
            const node = body.querySelector(`#${CSS.escape(dom)}`);
            const anchor = node && (node.closest('p, div, li, fieldset') || node);
            const date = fromRecord.dates[dom];
            if (!anchor) continue;
            const tag = el('span', { class: 'field-provenance', text: date ? `${FILE_PROVENANCE_TEXT}, ${recordDate(date)}` : FILE_PROVENANCE_TEXT });
            anchor.appendChild(tag);
            // spec-v1952: and it goes once the value is no longer the file's. It never did: an age typed
            // over the file's 58, or the example put in by Reset, still read "from your file, June 14,
            // 2026". The question path (markAutofilled) has dropped its caption on edit since spec-v754.
            if (node) dropOnEdit(node, tag);
          }
          const copyLink = [...content.querySelectorAll('.copy-row button')].find((b) => /copy link/i.test(b.textContent));
          const noLink = el('span', { class: 'muted', text: "Links aren't made from file values." });
          if (copyLink) copyLink.replaceWith(noLink);
          // spec-v1953: kept so Reset to example, which takes every file value off the page, can
          // give the reader their link back (see the reset handler).
          body._fromRecord = { noLink, copyLink };
          setTimeout(() => hoistResults(body), 0);
          setTimeout(() => dropDuplicateNotice(content, body), 0);
          setTimeout(() => foldRestatedNote(body), 0);
          watchDeclaredRanges(body);
          return;
        }
        // spec-v754: a query says "68 kg" and queryFill returns 68 in the
        // field's CANONICAL unit -- but the unit select next to that field
        // pre-selects the US-customary option (lb, in, °F) per spec-v283. Left
        // alone, 68 kg is read as 68 lb and Cockcroft-Gault answers 17.69
        // mL/min instead of 39. Reset the unit select on every query-filled
        // field to canonical first, exactly as applyExample does for the same
        // reason, and only for fields the query itself filled -- a deep link
        // carries its own `-unit` state and must keep the unit it was sent with.
        if (autofilledKeys && autofilledKeys.tileId === util.id) {
          resetUnitsToCanonical(autofilledKeys.keys);
        }
        const landedKeys = applyHashState(body);
        trackHashState(body);
        const hashKeys = new Set(Object.keys(parseHash(window.location.hash).state || {}));
        // spec-v752: re-assert the answer's position once everything else has
        // settled. hoistIntroNote installs a MutationObserver, and it parks the
        // note it lifts out of the live region immediately before #q-results --
        // which, after the synchronous hoist above has moved the region to the
        // front, puts the explanation back on top of the answer.
        //
        // Landing after that park is fiddlier than it looks, and the timing was
        // measured rather than reasoned about. On a tile whose result is
        // invalid until the example fills it -- abc-scale, poseidon, slums --
        // the note does not exist at render time at all: it arrives with the
        // fill below, and the observer parks it then. A microtask is too early
        // (the observer's own callbacks are microtasks). An animation frame is
        // ALSO too early: double-rAF was tried and still lost. A task is late
        // enough, so setTimeout it is. Do not "optimize" this into a frame.
        //
        // It sticks once it lands: the observer parks on its FIRST hoist only,
        // and later scans either drop a re-appended copy or undo, neither of
        // which moves the region. Idempotent, so the tiles that were already
        // right pay one no-op.
        setTimeout(() => hoistResults(body), 0);
        // Same task, same reason as the hoist above: a tile whose result is
        // invalid until the example fills it writes its notice with the fill,
        // so the synchronous pass saw a body that did not have it yet.
        setTimeout(() => dropDuplicateNotice(content, body), 0);
        // Same task, same reason: on the 419 tiles that compute behind an
        // await, the hoisted explanation does not exist yet when the pass above
        // runs. Idempotent -- a paragraph already folded is no longer a direct
        // child of the body, so this second pass sees nothing to do.
        setTimeout(() => foldRestatedNote(body), 0);

        // spec-v754: consumed once -- a later visit to the same tile is not
        // "from your question". Read before applyExample, because whether the
        // reader's own words filled anything decides if the example runs at all.
        const auto = autofilledKeys;
        autofilledKeys = null;
        const fromQuery = !!(auto && auto.tileId === util.id && auto.keys.size);

        // The example values land in the fields themselves, and the example
        // result is stated above them, so the old per-label "(example: 1)"
        // annotation only repeated what the reader could already see (and on
        // a checkbox it read as a meaningless "1").
        //
        // spec-v754: but NOT when the reader's own question filled some of
        // them. applyExample tops up whatever the hash did not set, which on a
        // partly-filled tile silently mixes demo values into the reader's --
        // "wells pe, hr 110" arrived with three of the reader's criteria and
        // four more from the worked example, scoring 6 instead of 3. A partly
        // answered question stays partly answered; spec-v755 asks for the rest.
        //
        // spec-v1946: and not under a link that carries state either. A link holds every field
        // the sharer filled and leaves out what was blank or unticked, so topping it up put the
        // example's values into exactly the fields the sharer had cleared: a Geneva link with no
        // PaO2 opened at PaO2 < 48.7 mmHg and scored 14 where the sharer saw 10, with the
        // example hint withheld below because the values were meant to be the sharer's own.
        // What the example run still owes such a link is its canonical-unit reset, for a field
        // the link sets without a `-unit` key (the inline-compute links, lib/query-compute.js).
        //
        // Only keys naming one of THIS tile's fields count. Moving straight from one tile to
        // another, the first tile's queued state writer can patch its own keys onto the new
        // route's hash, and those say nothing about what was shared here.
        const ownHashKeys = [...hashKeys].filter((k) => body.querySelector(`#${CSS.escape(k)}`));
        if (!fromQuery && ownHashKeys.length === 0) {
          applyExampleWhenReady(util, body, { skip: hashKeys });
        } else {
          if (!fromQuery) resetUnitsToCanonical(ownHashKeys.filter((k) => !hashKeys.has(`${k}-unit`)));
          applyHashStateWhenReady(body);
        }
        // spec-v760: the second prefill path. A tile with no MCP adapter has no
        // field shard, so navigateTo could not fill anything before routing --
        // but the tile has now rendered, and its own inputs describe themselves.
        // Read them, run the SAME extractor with the SAME safety rules, and
        // apply what it finds.
        const pending = pendingQuery;
        pendingQuery = null;
        let domFilled = null;
        if (pending && pending.tileId === util.id && !fromQuery) {
          domFilled = fillFromDom(body, pending.query);
        }

        if (fromQuery) {
          // A value the field could not hold did not land, so it is still
          // unanswered -- move it from "filled" to "ask about this".
          const held = [...auto.keys].filter((k) => landedKeys.has(k));
          if (held.length !== auto.keys.size) {
            const asked = new Set((auto.missing || []).map((f) => f.d));
            for (const row of auto.rows || []) {
              if (auto.keys.has(row.d) && !landedKeys.has(row.d) && !asked.has(row.d)) auto.missing.push(row);
            }
          }
          markAutofilled(body, held);
          // spec-v755: one question at a time. When it is answered and others
          // remain, the reader is already in the form and the remaining blanks
          // are the only things left to touch -- a queue of seven questions is
          // a form with extra steps.
          if (auto.missing && auto.missing.length) {
            const summary = held
              .map((k) => {
                const name = renderedLabel(body, k);
                const value = renderedValue(body, k);
                return (name && value) ? `${name.toLowerCase()} ${value}` : null;
              })
              .filter(Boolean)
              .join(', ');
            const card = askCard(body, auto.missing, summary);
            if (card) body.insertBefore(card, body.firstChild);
          }
        }
        // spec-v752: say once, under the answer, that these are example values.
        // Only when the example actually filled the fields -- a deep link or a
        // hash state means the values on screen are the reader's own, and
        // calling those an example would be a lie.
        if (hasExample && !fromQuery && !domFilled && hashKeys.size === 0) {
          showExampleHint(body, (META[util.id]?.example?.fields) || null);
        }
        // spec-v1009: after the fills, so a prefilled out-of-range value is
        // caught too.
        watchDeclaredRanges(body);
      });
    } catch (err) {
      console.error(`[sophiewell] renderer threw for tool "${util.id}":`, err);
      body.appendChild(el('p', { class: 'muted', text: `Error rendering tool: ${err.message}` }));
    }
  } else {
    console.warn(`[sophiewell] no renderer registered for tool "${util.id}"  -  showing coming-soon placeholder`);
    body.appendChild(
      el('p', {
        class: 'tool-description',
        text: 'This tool is coming soon. The data and renderer for this calculator are still being prepared.',
      })
    );
  }

  const metaBlock = renderMetaBlock(util);
  if (metaBlock) content.appendChild(metaBlock);
  // The same tab the pre-rendered /tools/<id>/ page opens. It used to be
  // `name + ' | Sophie Well'` with no clamp, so 30 tools opened a tab the
  // browser cut mid-word -- thakar-aki ran 91 characters -- while the static
  // page for the same tool opened a clamped 65, with a different separator.
  document.title = pageTitle(util.name);

  // Always reset scroll so the new view is visible.
  window.scrollTo({ top: 0, behavior: 'auto' });

  // Move focus to the heading for screen reader users.
  const h1 = content.querySelector('h1');
  if (h1) {
    h1.setAttribute('tabindex', '-1');
    h1.focus({ preventScroll: true });
  }
}

let currentRouteId = null;

// spec-v1623 step 4: dropped and chosen files. The hand-off maps come from the
// views that read files; see views/home-files.js.
const ACCEPT_FILES = { ...AF1503, ...AF1515, ...AF1516, ...AF1509, ...AF1513, ...AF1604, ...AF1602, ...AF1502, ...AF1510, ...AF1512, ...AF1506, ...AF1507, ...AF1508, ...AF1511, ...AF63, ...AF1514, ...AF1636, ...AF1630, ...AF1638, ...AF1698, ...AF1701, ...AFPALINT };
function navigateTo(hash) {
  currentRouteId = null;
  if (window.location.hash === hash) route();
  else window.location.hash = hash;
}
const homeFiles = createHomeFiles({
  acceptFiles: ACCEPT_FILES,
  navigate: navigateTo,
  toolName: (tid) => (UTIL_BY_ID.get(tid) || { name: tid }).name,
  computeAnswer: computeWithTile,
  fillTool: (fill) => { recordFill = fill; },
});

// spec-v1624: values from a health record, held in memory for the one
// navigation that opens their tool. They go into the fields directly and
// never into the URL: a link lands in history, sync and screenshots.
let recordFill = null;
export const FILE_PROVENANCE_TEXT = 'from your file';

function fillFields(root, values) {
  resetUnitsToCanonical(new Set(Object.keys(values)));
  for (const [dom, value] of Object.entries(values)) {
    const node = root.querySelector(`#${CSS.escape(dom)}`);
    if (!node) continue;
    node.value = String(value);
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

// The answer a tool gives for these values, read from the tool itself: it is
// rendered out of sight, filled, and its headline read -- the same number the
// reader sees on opening it. Used by the records panel.
// One at a time: tools share field ids (scr, age, sex), and two hidden copies
// in the document at once would read each other's inputs.
let computeQueue = Promise.resolve();
function computeWithTile(id, values) {
  const run = computeQueue.then(() => computeOneTile(id, values));
  computeQueue = run.catch(() => null);
  return run;
}

async function computeOneTile(id, values) {
  if (labelGate(id, new Date())) return null;
  const renderer = RENDERERS[id];
  if (!renderer) return null;
  const host = el('div', { class: 'record-offscreen', 'aria-hidden': 'true' });
  document.body.appendChild(host);
  try {
    renderer(host);
    fillFields(host, values);
    await new Promise((r) => setTimeout(r, 30));
    const q = host.querySelector('#q-results') || host;
    const line = q.querySelector('h2, .result-band, li, p');
    return line ? line.textContent.replace(/\s+/g, ' ').trim() : null;
  } catch {
    return null;
  } finally {
    host.remove();
  }
}

function route() {
  const parsed = parseHash(window.location.hash);
  const id = parsed.route;
  // spec-v1624: #/records is "Your record can fill these tools".
  if (!id && parsed.sub === 'records') {
    const main = getMain();
    if (main && currentRouteId !== '/records') {
      currentRouteId = '/records';
      homeFiles.renderRecords(main);
      document.title = 'Your record · Sophie Well';
    }
    return;
  }
  // spec-v1623: #/intake is the inventory of files the reader chose or dropped.
  if (!id && parsed.sub === 'intake') {
    const main = getMain();
    if (main && currentRouteId !== '/intake') {
      currentRouteId = '/intake';
      homeFiles.renderInventory(main);
      document.title = 'Your files · Sophie Well';
    }
    return;
  }
  if (!id) {
    currentRouteId = null;
    restoreHome();
    return;
  }
  // A retired duplicate resolves to the tile that survived it, and the hash is
  // rewritten so the address bar, a copied link and a reload all agree.
  const alias = RETIRED_TILE_ALIASES.get(id);
  if (alias && UTIL_BY_ID.has(alias)) {
    window.location.replace(`#${alias}`);
    return;
  }
  const util = UTIL_BY_ID.get(id);
  if (util) {
    if (currentRouteId !== id) {
      currentRouteId = id;
      renderToolView(util);
      // spec-v1623: a file dropped on the home page opens here, already in the tool.
      homeFiles.afterToolRender(util, document.getElementById('tool-body'));
    }
  } else {
    currentRouteId = null;
    restoreHome();
    // spec-v29 wave 29-2: removed-tile hashes show a one-line note above
    // the home view. The note is inserted on every navigation so that
    // following a removed-tile permalink always surfaces the explanation.
    if (REMOVED_V29_IDS.has(id)) {
      const main = getMain();
      if (main) {
        const note = el('p', {
          class: 'deprecation-notice',
          role: 'note',
          'aria-label': 'Removed tile',
          text: REMOVED_V29_IDS.get(id),
        });
        main.insertBefore(note, main.firstChild);
      }
    } else if (/^[a-z0-9][a-z0-9_-]*$/i.test(id) && !document.getElementById(id)) {
      // spec-v1981: any other unknown id -- a mistyped link, or an uncached /tools/<x>/ the service worker
      // sent here offline -- used to show the home page with no word that the link was wrong. Say so, and
      // search for its words, so the tool it meant is one click away.
      const main = getMain();
      const input = document.getElementById('hero-search');
      if (main) {
        main.insertBefore(el('p', { class: 'deprecation-notice', role: 'note', text: `No tool lives at #${id}. The closest matches are below.` }), main.firstChild);
      }
      if (input) {
        input.value = id.replace(/[-_]+/g, ' ');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  }
}

// ----- Topbar search (typeahead -> direct navigation) ---------------------

function scoreUtility(util, tokens) {
  const name = util.name.toLowerCase();
  const id = util.id.toLowerCase();
  let score = 0;
  for (const t of tokens) {
    if (!t) continue;
    const inName = name.indexOf(t);
    const inId = id.indexOf(t);
    if (inName === -1 && inId === -1) return -1;
    if (name === t || id === t) score += 1000;
    if (inName === 0) score += 200;
    else if (inName > 0) score += Math.max(40 - inName, 5);
    if (inId === 0) score += 120;
    else if (inId > 0) score += 30;
    if (new RegExp('\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(util.name)) score += 60;
  }
  return score;
}

function searchUtilities(query, limit) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const ranked = [];
  for (const util of UTILITIES) {
    const s = scoreUtility(util, tokens);
    if (s >= 0) ranked.push({ util, score: s });
  }
  ranked.sort((a, b) => b.score - a.score || a.util.name.localeCompare(b.util.name));
  return ranked.slice(0, limit).map((r) => r.util);
}


// spec-v53: the home-view search combobox. Mirrors the topbar search, with
// one difference: focusing the empty input lists the entire catalog A-Z so
// the bar doubles as the "browse all tools" affordance the retired
// tool-picker <select> used to provide. Typing narrows to the ranked top
// matches; click / Enter routes to the tile.
// spec-v754: which fields on the next tile came from what the reader typed.
//
// It cannot ride in the hash: a deep link someone was SENT and a query someone
// just typed produce the same URL, and captioning a stranger's link "from your
// question" would be a lie. So it is held here for exactly one navigation and
// cleared by the render that consumes it.
let autofilledKeys = null;

// spec-v760: the reader's words, held for a tile that could not be prefilled
// before it rendered -- one without an MCP adapter, and so without a field
// shard. Same one-navigation lifetime as autofilledKeys, and consumed by the
// render that follows.
let pendingQuery = null;

// spec-v766: word rarity across every tile name, built once on first use.
let NAME_COUNTS = null;
function tileNameCounts() {
  if (!NAME_COUNTS) NAME_COUNTS = buildNameCounts(UTILITIES.map((u) => u.name));
  return NAME_COUNTS;
}
let NAME_INDEX = null;
function tileNameIndex() {
  if (!NAME_INDEX) NAME_INDEX = buildNameIndex(UTILITIES);
  return NAME_INDEX;
}

let heroSearchDocClickBound = false;
// Re-ranks the open hero-search results after the synonym table or the search corpus arrives. Both load in the
// background at boot, and a query typed before they land was ranked on names alone and stayed that way until the
// next keystroke ("they denied it" showed a Texas tool instead of the appeal letter on a slow load). Each
// bindHeroSearch() replaces this with one bound to the live input; it leaves a row the reader picked alone.
let refreshHeroResults = () => {};
function bindHeroSearch() {
  const input = document.getElementById('hero-search');
  const list = document.getElementById('hero-search-results');
  if (!input || !list) return;

  let activeIndex = -1;
  let currentMatches = [];
  // spec-v756: whether the reader has actually chosen a row, as opposed to
  // render() having highlighted the first one for them. Without this the
  // ambiguity check never runs -- every Enter looks like a deliberate pick,
  // because activeIndex is 0 the moment anything is typed.
  let userPicked = false;
  // answer-shaped-results: the inline compute for the current query (or null).
  // When set, its tile leads the list, its option shows the computed value, and
  // selecting it routes with the parsed inputs prefilled.
  let inlineCompute = null;
  // answer-shaped-results: when the top hit came from the curated synonym table,
  // its option shows a "matched: '<phrase>'" breadcrumb so a non-obvious
  // patient-phrasing route ("they denied it" -> appeal-letter) explains itself.
  let answerHit = null;
  const ALL = UTILITIES.slice().sort((a, b) => a.name.localeCompare(b.name));

  function setExpanded(open) {
    input.setAttribute('aria-expanded', open ? 'true' : 'false');
    list.hidden = !open;
  }

  function setActive(idx) {
    const items = list.querySelectorAll('.hero-search-result');
    items.forEach((node, i) => {
      const on = i === idx;
      node.classList.toggle('is-active', on);
      node.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) {
        input.setAttribute('aria-activedescendant', node.id);
        node.scrollIntoView({ block: 'nearest' });
      }
    });
    if (idx === -1) input.removeAttribute('aria-activedescendant');
    activeIndex = idx;
  }


  // spec-v756: two plain choices when the query is ambiguous.
  //
  // "correct the sodium" is two different calculators -- one corrects a
  // measured sodium for hyperglycemia, the other works out how fast it is safe
  // to raise sodium in hyponatremia. They answer different questions, and
  // picking wrong at the bedside is not a small error. The ranker says so
  // plainly: the top four all score identically.
  //
  // This is the ONLY state in the program where a page appears before an answer
  // does, and that is the point. Ambiguity is the one case where guessing costs
  // more than asking.
  const AMBIGUITY_MARGIN = 0.95;

  function ambiguousMatches(query) {
    // An inline-compute hit parsed real values out of the query; there is
    // nothing ambiguous about it.
    if (inlineCompute) return null;
    const ranked = resolvePromptRanked(rankingQuery(query, SYNONYM_ENTRIES, audienceHint()), tileCorpus(), SYNONYM_ENTRIES, audienceHint(), 4);
    if (ranked.length < 2) return null;
    // A curated synonym is a deliberate routing decision, not a coincidence of
    // token scores. Trust it.
    if (ranked[0].why === 'synonym') return null;
    if (ranked[1].score < ranked[0].score * AMBIGUITY_MARGIN) return null;
    const tied = ranked.filter((r) => r.score >= ranked[0].score * AMBIGUITY_MARGIN).slice(0, 3);
    const utils = tied.map((r) => UTIL_BY_ID && UTIL_BY_ID.get(r.tileId)).filter(Boolean);
    return utils.length >= 2 ? utils : null;
  }

  // What each option needs from the reader, so they can pick by what they have
  // in front of them. Built from the required fields in the tile's own
  // registry, trimmed to two or three names -- the same restraint spec-v755
  // uses, because these labels are written for an agent, not for a nurse.
  async function needsLine(tileId) {
    try {
      const fields = await loadFields(tileId);
      if (!fields) return '';
      const names = fields
        .filter((f) => f.r)
        .map((f) => String(f.l || '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .slice(0, 3);
      if (!names.length) return '';
      return `Needs ${names.join(', ').toLowerCase()}.`;
    } catch { return ''; }
  }

  async function renderPickCard(query, utils) {
    const host = document.getElementById('home-view');
    if (!host) return;
    const old = host.querySelector('.pick-card');
    if (old) old.remove();

    const card = el('div', { class: 'pick-card' });
    card.appendChild(el('p', { class: 'pick-q', text: 'Which one do you mean?' }));
    card.appendChild(el('p', {
      class: 'pick-sub',
      text: 'More than one calculator matches. Pick one and anything you typed carries over.',
    }));
    const picks = el('div', { class: 'picks' });
    for (const util of utils) {
      const btn = el('button', { type: 'button', class: 'pick' }, [
        el('span', { class: 'pick-name', text: util.name }),
      ]);
      const oneLiner = corpusOneLiner(SEARCH_CORPUS[util.id]);
      if (oneLiner) btn.appendChild(el('span', { class: 'pick-desc', text: oneLiner }));
      const needs = await needsLine(util.id);
      if (needs) btn.appendChild(el('span', { class: 'pick-needs', text: needs }));
      // Route through the same path the listbox uses, so hash building, unit
      // resetting, and provenance all stay in one place.
      btn.addEventListener('click', () => {
        input.value = query;
        card.remove();
        navigateTo(util);
      });
      picks.appendChild(btn);
    }
    card.appendChild(picks);
    host.appendChild(card);
  }

  function clearPickCard() {
    const card = document.querySelector('.pick-card');
    if (card) card.remove();
  }

  async function navigateTo(util) {
    if (!util) return;
    // spec-v754: the reader typed values; spend them. queryCompute's 22
    // templates keep priority where one fires -- each is checked against a
    // unit-tested expected value, which the generic path cannot claim. For
    // every other tile, read the tile's own field registry and fill what the
    // query says. A failed fetch or an unexposed tile just means an empty form,
    // which is what happened before this existed.
    const query = input.value.trim();
    let state = null;
    if (inlineCompute && util.id === inlineCompute.tile) {
      state = inlineCompute.inputs;
      autofilledKeys = { tileId: util.id, keys: new Set(Object.keys(state)), missing: [], filled: state };
    } else if (query) {
      try {
        const fields = await loadFields(util.id);
        if (fields) {
          const { filled, missing } = queryFill(query, fields);
          const keys = Object.keys(filled);
          if (keys.length) {
            state = {};
            // A checkbox reads '1'/'true' out of the hash; everything else
            // takes the value as typed.
            for (const k of keys) state[k] = filled[k] === true ? '1' : String(filled[k]);
            // spec-v755 carries `missing` so the tile can ask for the first one
            // in words instead of leaving the reader to find the blank field.
            autofilledKeys = { tileId: util.id, keys: new Set(keys), missing, filled, rows: fields };
          }
        }
      } catch { /* prefill is a courtesy, never a gate on opening the tile */ }
      // spec-v760: no shard, or a shard that filled nothing. Carry the words
      // so the tile can try again from its own rendered fields once it exists.
      if (!state) pendingQuery = { tileId: util.id, query };
    }
    const targetHash = state ? buildHash({ route: util.id, state }) : '#' + util.id;
    input.value = '';
    currentMatches = [];
    inlineCompute = null;
    answerHit = null;
    clear(list);
    setExpanded(false);
    setActive(-1);
    input.blur();
    if (location.hash === targetHash) {
      currentRouteId = null;
      route();
    } else {
      location.hash = targetHash;
    }
  }

  // Empty query (e.g. on focus) lists the whole catalog A-Z; a typed query
  // returns the ranked top matches.
  function matchesFor(query) {
    const q = query.trim();
    // answer-shaped-results: parse an unambiguous numeric query ("bmi 180 lb
    // 5'10", "map 120/80") once per render; a complete parse promotes its tile
    // to the front so its answer leads. Ambiguous/partial parses return null and
    // routing is unchanged.
    inlineCompute = q ? queryCompute(q) : null;
    // A built-in template answers whatever it parses. When the query names a different calculator more
    // specifically -- "anion gap delta delta sodium 140 ..." names Anion Gap & Delta-Delta -- the template
    // yields (lib/name-match.js mostSpecificNamed, the rule answer_query uses).
    if (inlineCompute) {
      const named = mostSpecificNamed(q, UTILITIES);
      if (named.length && !named.some((t) => t.id === inlineCompute.tile)) inlineCompute = null;
    }
    if (!q) return ALL;
    // spec-v765: rank on the words, not the values. The reader's numbers are
    // inputs, never name tokens, and they outrank the name they sit beside --
    // "creatinine 2.4 ... 0.9" reached COMPERA 2.0. Extraction still sees the
    // whole query; only the ranking ignores the digits.
    const rq = rankingQuery(q, SYNONYM_ENTRIES, audienceHint());
    const ranked = searchUtilities(rq, 12);
    // spec-v7 §3.2: searchUtilities ranks on name/id only and is blind to the
    // curated synonym table and patient phrasing, so a query like "they denied
    // it" -> appeal-letter or "kidney function" -> egfr (which share no token
    // with the tile name) returned nothing useful or the wrong tile. Consult
    // resolvePrompt() (synonyms -> token ranker -> one-edit retry) and surface
    // its single best tile first so patient-mental-model queries resolve to the
    // right tool. resolvePrompt returns null below its threshold, so a
    // non-matching query simply falls back to the name/id ranking.
    const r = resolvePrompt(rq, tileCorpus(), SYNONYM_ENTRIES, audienceHint());
    answerHit = (r && r.tileId && r.why === 'synonym' && r.phrase)
      ? { tileId: r.tileId, phrase: r.phrase }
      : null;
    let list = ranked;
    if (r && r.tileId && UTIL_BY_ID) {
      const u = UTIL_BY_ID.get(r.tileId);
      if (u) list = [u, ...ranked.filter((x) => x.id !== u.id)].slice(0, 12);
    }
    // spec-v766: a tile the query NAMES leads, whatever the token ranker made of
    // it. Overlap scoring lets a shorter name beat a longer one that contains
    // it -- "TyG-BMI (Triglyceride-Glucose-BMI Index)" lost to "BMI Calculator",
    // and "Modified Glasgow (Imrie)" to the Ranson/BISAP tile it shares
    // "pancreatitis severity" with. Only a STRONG match promotes; a weak one
    // leaves the ranker's own order alone, which is what it is for.
    //
    // Looked up by name word rather than filtered from the ranker's output,
    // because the ranker sometimes returns a single row and the named tile is
    // not in it at all.
    //
    // A synonym hit is NOT a reason to skip this. The curated table maps generic
    // phrases -- "early warning score" -> NEWS2 -- and a query naming PEWS says
    // that phrase on its way to naming a different tile. What protects the
    // curated routes is minHits: "they denied it" and "kidney function" name no
    // tile with two distinctive words, so nothing is promoted over them.
    {
      const named = findNamed(rq, tileNameIndex(), tileNameCounts(), (id) => UTIL_BY_ID && UTIL_BY_ID.get(id), { minHits: 2 });
      if (named && list[0] !== named) list = [named, ...list.filter((x) => x.id !== named.id)].slice(0, 12);
    }

    // spec-v772: a reader who types a calculator's whole name gets that
    // calculator. findNamed above scores rarity x coverage, which still let a
    // sibling win an exact name -- "KDIGO CKD Staging (GxA risk)" put kdigo-aki
    // first, "ABC Score (Massive Transfusion)" put abc-mtp first. The MCP server
    // learned this rule first (spec-v771) and the two surfaces then DISAGREED on
    // the same words, which is the thing lib/name-match.js exists to prevent.
    if (rq) {
      let top = null;
      let topScore = -1;
      for (const u of list) {
        if (!namesInFull(rq, u.name)) continue;
        const sc = nameMatch(rq, u.name, tileNameCounts()).score;
        if (sc > topScore) { topScore = sc; top = u; }
      }
      if (top && list[0] !== top) list = [top, ...list.filter((x) => x.id !== top.id)].slice(0, 12);
      // A tile named in every word, and not inside a longer named name, leads even when the ranker never
      // returned it: "anion gap delta delta sodium 140 ..." listed only the plain Anion Gap. Only when one
      // tile qualifies; two is a question for the reader.
      const specific = mostSpecificNamed(rq, UTILITIES);
      const lead = specific.length === 1 && UTIL_BY_ID ? UTIL_BY_ID.get(specific[0].id) : null;
      if (lead && list[0] !== lead) list = [lead, ...list.filter((x) => x.id !== lead.id)].slice(0, 12);
    }

    // The inline-compute tile leads (injected if the ranker did not surface it).
    if (inlineCompute && UTIL_BY_ID) {
      const cu = UTIL_BY_ID.get(inlineCompute.tile);
      if (cu) list = [cu, ...list.filter((x) => x.id !== cu.id)].slice(0, 12);
      else inlineCompute = null; // compute tile not in the catalog; drop it
    }
    return list;
  }

  function render(query) {
    clear(list);
    currentMatches = matchesFor(query);
    if (currentMatches.length === 0) {
      list.appendChild(el('li', { class: 'hero-search-empty', role: 'presentation', text: 'No tools match.' }));
      setExpanded(true);
      setActive(-1);
      return;
    }
    currentMatches.forEach((util, i) => {
      const isCompute = inlineCompute && util.id === inlineCompute.tile;
      const children = [
        el('span', { class: 'hsr-name', text: util.name }),
        el('span', { class: 'hsr-group', text: GROUP_LABELS[util.group] || util.group }),
      ];
      // answer-shaped-results: show the computed value on the inline-compute
      // tile's option; selecting it opens the tile with the inputs prefilled.
      if (isCompute) {
        children.push(el('span', { class: 'hsr-compute', text: `= ${inlineCompute.label} ${inlineCompute.text}` }));
      }
      // answer-shaped-results: on a non-obvious synonym-routed top hit, add a
      // plain-language one-liner (from the search corpus) and the "matched: …"
      // breadcrumb, turning the top row into a compact answer card.
      if (answerHit && util.id === answerHit.tileId) {
        const oneLiner = corpusOneLiner(SEARCH_CORPUS[util.id]);
        if (oneLiner) children.push(el('span', { class: 'hsr-desc', text: oneLiner }));
        children.push(el('span', { class: 'hsr-why', text: `matched: "${answerHit.phrase}"` }));
      }
      const item = el('li', {
        class: isCompute ? 'hero-search-result is-compute' : 'hero-search-result',
        role: 'option',
        id: `hero-search-result-${i}`,
        'data-tool': util.id,
        'aria-selected': 'false',
      }, children);
      // mousedown so the route fires before the input-blur close handler.
      item.addEventListener('mousedown', (e) => { e.preventDefault(); navigateTo(util); });
      item.addEventListener('mouseenter', () => { userPicked = true; setActive(i); });
      list.appendChild(item);
    });
    setExpanded(true);
    setActive(0);
  }

  input.addEventListener('focus', () => render(input.value));

  // spec-v751: the example chips. A chip is a demonstration, so it does exactly
  // what typing does -- fill the box, focus it, run the same render. No separate
  // routing path, or the example would stop being an honest example.
  document.querySelectorAll('.hero-chip:not(.hero-file-chip)').forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.dataset.q || chip.textContent;
      input.focus();
      userPicked = false;
      clearPickCard();
      render(input.value);
    });
  });
  input.addEventListener('input', () => { userPicked = false; clearPickCard(); render(input.value); });
  refreshHeroResults = () => {
    if (!userPicked && input.isConnected && input.value.trim() && !list.hidden) render(input.value);
  };


  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      if (!currentMatches.length) return;
      userPicked = true;
      setActive((activeIndex + 1) % currentMatches.length);
      e.preventDefault();
    } else if (e.key === 'ArrowUp') {
      if (!currentMatches.length) return;
      userPicked = true;
      setActive((activeIndex - 1 + currentMatches.length) % currentMatches.length);
      e.preventDefault();
    } else if (e.key === 'Enter') {
      if (userPicked && activeIndex >= 0 && currentMatches[activeIndex]) {
        // An explicit pick from the listbox is never ambiguous -- the reader
        // just told us which one they meant.
        e.preventDefault();
        clearPickCard();
        navigateTo(currentMatches[activeIndex]);
      } else if (currentMatches[0]) {
        e.preventDefault();
        const query = input.value.trim();
        const tied = ambiguousMatches(query);
        if (tied) {
          setExpanded(false);
          renderPickCard(query, tied);
        } else {
          clearPickCard();
          navigateTo(currentMatches[0]);
        }
      }
    } else if (e.key === 'Escape') {
      if (input.value || !list.hidden) {
        input.value = '';
        clear(list);
        currentMatches = [];
        setExpanded(false);
        setActive(-1);
        e.preventDefault();
      }
    }
  });

  // Close on an outside click. Bound once at the document level (the hero
  // element itself is replaced on each restoreHome clone, so the handler
  // re-queries the live nodes by id rather than closing over them).
  if (!heroSearchDocClickBound) {
    heroSearchDocClickBound = true;
    document.addEventListener('click', (e) => {
      const inp = document.getElementById('hero-search');
      const lst = document.getElementById('hero-search-results');
      if (!inp || !lst) return;
      if (e.target === inp || lst.contains(e.target)) return;
      // spec-v751: an example chip is part of the search UI, not a click
      // outside it. Without this the chip fills the box and this handler
      // immediately closes the listbox it just opened.
      if (e.target.closest && e.target.closest('.hero-chip')) return;
      inp.setAttribute('aria-expanded', 'false');
      lst.hidden = true;
    });
  }
}

// ----- Service worker registration ----------------------------------------

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const isHttps = window.location.protocol === 'https:';
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (!isHttps && !isLocal) return;
  // The service worker file is added in step 6.
  navigator.serviceWorker.register('sw.js').catch(() => {
    // Silent: offline support is best-effort.
  });
  // spec-v1541 §3: one footer line saying what is saved for offline use.
  installOfflineStatus(document.getElementById('offline-status'), navigator.serviceWorker, navigator.storage);
}

// ----- Boot ----------------------------------------------------------------

// ----- spec-v1900: don't spend a reader's click on a recompute ---------------

// A text input fires its native `change` when focus LEAVES it, and that happens at MOUSEDOWN -- before
// `mouseup`, and so before the `click` the reader is making. Views bind `run` to that `change` (938 of them)
// and `run` clears the result region, so pressing a button inside the result removes that button from the
// document before its own click is dispatched: the click is thrown away and nothing happens. Press again and
// it works, which is why it reads as flaky rather than broken.
//
// Measured across a sample of 36 tools: of the 10 that have both a copy button and a text field, 10 lost the
// first click. Untouched, every one of them copied on the first press -- so it is the editing that breaks it,
// which is the most ordinary order there is: fill the form in, then copy the answer.
//
// The recompute is REDUNDANT, which is what makes this safe to defer: 935 views bind `input` to `run` as
// well, so typing has already recomputed on every keystroke and what is on screen is current. The `change`
// at mousedown would rebuild identical output.
//
// So while a press is in progress on a button inside the result, this keeps the `change` from reaching the
// view -- a capture listener on the document runs before the field's own -- and re-dispatches it once the
// click has been delivered, so a view that recomputes only on `change` still gets its event. Nothing is
// suppressed outside that window.
function deferRecomputeDuringResultPress() {
  let pressed = null;
  let held = null;

  // spec-v1902: the safety argument above holds only where the view recomputes on `input` too, and THREE of
  // the 938 do not -- `carin-eob-reader`'s coinsurance box among them. On those, what is on screen after an
  // edit is STALE until the `change` lands, so deferring that recompute would hand the reader a copy of the
  // previous answer. A wrong number quietly copied is far worse than a press that has to be repeated.
  //
  // So the condition is measured instead of assumed: typing is watched, and the deferral applies only when
  // the result actually rebuilt in response to it -- which is the proof that the view recomputes live and
  // that the pending `change` has nothing new to say. Where it did not rebuild, the recompute goes through
  // untouched and the press is lost as before, which is the correct trade.
  let lastInput = { field: null, at: -1 };
  let lastRebuild = -1;
  const now = () => (window.performance && window.performance.now ? window.performance.now() : Date.now());
  // spec-v1904: watch the DOCUMENT, not `#tool-body`.
  //
  // This read `getElementById('tool-body') || document.body`, and took the fallback every time: the element
  // is not in index.html, and boot() calls this before route() renders it. So it worked -- by call order.
  // Had it ever bound to `#tool-body` itself, routing from one tool to another REPLACES that element (probed:
  // the node is gone after a hash change), the observer would be left watching a detached node, `lastRebuild`
  // would freeze, and the deferral would quietly stop applying from the second tool onwards. It fails closed,
  // so nothing would break loudly -- the lost first click would simply come back, and every test here loads
  // its page fresh, so none of them would have noticed.
  new window.MutationObserver(() => { lastRebuild = now(); })
    .observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('input', (e) => { lastInput = { field: e.target, at: now() }; }, true);
  const screenIsCurrent = (field) => lastInput.field === field && lastRebuild > lastInput.at;
  document.addEventListener('pointerdown', (e) => {
    const t = e.target;
    if (!t || typeof t.closest !== 'function') return;
    const btn = t.closest('button');
    pressed = btn && btn.closest('#q-results, #tool-body .copy-row') ? btn : null;
  }, true);
  document.addEventListener('change', (e) => {
    if (!pressed) return;
    const f = e.target;
    if (!f || !/^(INPUT|TEXTAREA)$/.test(f.tagName || '')) return;
    if (/^(file|checkbox|radio)$/.test(f.type || '')) return;
    if (!screenIsCurrent(f)) return;   // the recompute has something to say: let it through
    e.stopPropagation();
    held = f;
  }, true);
  const release = () => {
    const f = held;
    pressed = null; held = null;
    // After the click has been delivered, so the button's own handler has already run.
    if (f) window.setTimeout(() => { f.dispatchEvent(new Event('change', { bubbles: true })); }, 0);
  };
  document.addEventListener('pointerup', release, true);
  document.addEventListener('pointercancel', release, true);
}

function boot() {
  captureHomeSnapshot();
  // spec-v29 §5.3: a deep-linked #a=<audience> overrides the nurse-first
  // default and biases the synonym resolver's audience hint. The chip-filter
  // UI was removed in spec-v51/v53, so this only reads the hash now.
  const initial = parseHash(window.location.hash);
  if (initial.audience) filterState.audience = initial.audience;
  bindHeroSearch();
  homeFiles.bindHome();
  bindSkipLink();
  installKeyboard();
  // spec-v7 §3.2: load the synonym table once at boot. Hero search degrades
  // to fuzzy-only if the fetch fails (e.g., file:// load); synonyms are an
  // optional accelerator, not a hard dependency.
  loadSynonyms().then((entries) => { SYNONYM_ENTRIES = entries; refreshHeroResults(); }).catch(() => {});
  // plain-language-search: load the search corpus once at boot, then rebuild the
  // tile corpus so desc-channel (summary/band) terms become matchable. spec-v736
  // tiered the corpus into corpus.json (Tier 1: name/group/audiences/specialties)
  // + corpus-detail.json (Tier 2: the desc prose); merge both per id so ranking
  // sees the same row as the pre-tiering single file. Same accelerator-not-
  // dependency contract: if Tier 2 fails, Tier 1 still ranks on name / specialties;
  // if both fail the corpus stays empty and hero search ranks on name / id / tags.
  Promise.all([
    fetchJson('data/search-corpus/corpus.json'),
    fetchJson('data/search-corpus/corpus-detail.json').catch(() => ({})),
  ])
    .then(([index, detail]) => {
      if (!index || typeof index !== 'object') return;
      const d = detail && typeof detail === 'object' ? detail : {};
      const merged = {};
      for (const id of Object.keys(index)) merged[id] = { ...index[id], ...(d[id] || {}) };
      SEARCH_CORPUS = merged;
      TILE_CORPUS_CACHE = null;
      refreshHeroResults();
    })
    .catch(() => {});
  window.addEventListener('hashchange', route);
  // spec-v1542: a typed decimal comma reaches every number field as a point, never dropped (375 for 37,5).
  installDecimalComma(document);
  deferRecomputeDuringResultPress();
  route();
  registerServiceWorker();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}

export { UTILITIES, UTIL_BY_ID };

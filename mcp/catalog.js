// spec-v183 §2.3-§2.4: assemble the MCP calculator registry.
//
// Single source of truth (spec-v183 §1.2): compute logic stays in lib/*.js,
// citations/examples/specialties/interpretation stay in lib/meta.js, and the
// tile's name/group/clinical flag stay in app.js `UTILITIES`. This module joins
// the three at load time. The adapter contributes ONLY the input schema and the
// pure mapping functions; everything else is read, never re-typed.
//
// app.js is parsed as TEXT (the same static-parse discipline as
// scripts/check-catalog-truth.mjs) rather than imported, because app.js couples
// to the browser DOM and must never be loaded in the Node MCP process.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { META } from '../lib/meta.js';
import { fieldSchema, makeToArgs, validateInputs, normalizeFieldKinds, FIELD_KINDS } from './fields.js';

import toxV86 from './adapters/tox-v86.js';
import hepV124 from './adapters/hep-v124.js';
import acidbaseV129 from './adapters/acidbase-v129.js';
import cardioV90 from './adapters/cardio-v90.js';
import pulmV91 from './adapters/pulm-v91.js';
import neuroV118 from './adapters/neuro-v118.js';
import endoV136 from './adapters/endo-v136.js';
import periopV97 from './adapters/periop-v97.js';
import oneformulaV167 from './adapters/oneformula-v167.js';
import cardioV101 from './adapters/cardio-v101.js';
import hemeV132 from './adapters/heme-v132.js';
import giV126 from './adapters/gi-v126.js';
import cardioV102 from './adapters/cardio-v102.js';
import cardioV104 from './adapters/cardio-v104.js';
import cvriskV103 from './adapters/cvrisk-v103.js';
import critcareV112 from './adapters/critcare-v112.js';
import fluidrespV113 from './adapters/fluidresp-v113.js';
import hepgiV93 from './adapters/hepgi-v93.js';
import hemoncV94 from './adapters/hemonc-v94.js';
import neuroV119 from './adapters/neuro-v119.js';
import neuroV120 from './adapters/neuro-v120.js';
import neuroV121 from './adapters/neuro-v121.js';
import neuroV122 from './adapters/neuro-v122.js';
import nephroV127 from './adapters/nephro-v127.js';
import renalV128 from './adapters/renal-v128.js';
import uroV130 from './adapters/uro-v130.js';
import uroV131 from './adapters/uro-v131.js';
import hemodynamicsV87 from './adapters/hemodynamics-v87.js';
import nephroV92 from './adapters/nephro-v92.js';
import ebmV163 from './adapters/ebm-v163.js';
import ophthoV164 from './adapters/ophtho-v164.js';
import echoV158 from './adapters/echo-v158.js';
import rheumV147 from './adapters/rheum-v147.js';
import vteV106 from './adapters/vte-v106.js';
import vascularV105 from './adapters/vascular-v105.js';
import nutritionEnergyV152 from './adapters/nutrition-energy-v152.js';
import endoMetabV161 from './adapters/endo-metab-v161.js';
import gapsV185 from './adapters/gaps-v185.js';
import specialtymathV186 from './adapters/specialtymath-v186.js';
import oncStagingV187 from './adapters/onc-staging-v187.js';
import hemeStagingV188 from './adapters/heme-staging-v188.js';
import hemeRiskV189 from './adapters/heme-risk-v189.js';
import hepgiV190 from './adapters/hepgi-v190.js';
import dermuroV191 from './adapters/dermuro-v191.js';
import riskV192 from './adapters/risk-v192.js';
import ltcgaV173 from './adapters/ltcga-v173.js';
import ltcgaV174 from './adapters/ltcga-v174.js';
import ltcgaV175 from './adapters/ltcga-v175.js';
import ltcgaV176 from './adapters/ltcga-v176.js';
import ltcgaV177 from './adapters/ltcga-v177.js';
import ltcgaV178 from './adapters/ltcga-v178.js';
import ltcgaV179 from './adapters/ltcga-v179.js';
import ltcgaV181 from './adapters/ltcga-v181.js';
import ltcgaV182 from './adapters/ltcga-v182.js';
import neuroV95 from './adapters/neuro-v95.js';
import neuroV117 from './adapters/neuro-v117.js';
import psychV96 from './adapters/psych-v96.js';
import psychV123 from './adapters/psych-v123.js';
import pulmV114 from './adapters/pulm-v114.js';
import pulmnodV115 from './adapters/pulmnod-v115.js';
import toxV110 from './adapters/tox-v110.js';
import traumaV108 from './adapters/trauma-v108.js';
import traumaclassV109 from './adapters/traumaclass-v109.js';
import rheumV148 from './adapters/rheum-v148.js';
import rheumV160 from './adapters/rheum-v160.js';
import rheumPeriopV89 from './adapters/rheum-periop-v89.js';
import rheumObV156 from './adapters/rheum-ob-v156.js';
import spineV146 from './adapters/spine-v146.js';
import orthoV144 from './adapters/ortho-v144.js';
import orthoV145 from './adapters/ortho-v145.js';
import surgV142 from './adapters/surg-v142.js';
import urologyV153 from './adapters/urology-v153.js';
import gynV139 from './adapters/gyn-v139.js';
import obV138 from './adapters/ob-v138.js';
import ltcgaV180 from './adapters/ltcga-v180.js';
import metabolicOncV88 from './adapters/metabolic-onc-v88.js';
import enviroV111 from './adapters/enviro-v111.js';
import eddecisionV107 from './adapters/eddecision-v107.js';
import warfarinV133 from './adapters/warfarin-v133.js';
import emsV149 from './adapters/ems-v149.js';
import pkV166 from './adapters/pk-v166.js';
import radiologyV165 from './adapters/radiology-v165.js';
import frailtyV143 from './adapters/frailty-v143.js';
import functionV154 from './adapters/function-v154.js';
import hepV125 from './adapters/hep-v125.js';
import idV137 from './adapters/id-v137.js';
import lymphomaV135 from './adapters/lymphoma-v135.js';
import neuroDisabilityV159 from './adapters/neuro-disability-v159.js';
import oncV134 from './adapters/onc-v134.js';
import suitesV155 from './adapters/suites-v155.js';
import pedsV98 from './adapters/peds-v98.js';
import pedsV140 from './adapters/peds-v140.js';
import pedsGrowthV141 from './adapters/peds-growth-v141.js';
import pedsPercentileV169 from './adapters/peds-percentile-v169.js';
import dermV151 from './adapters/derm-v151.js';
import acsV193 from './adapters/acs-v193.js';
import hemoV194 from './adapters/hemo-v194.js';
import ventV195 from './adapters/vent-v195.js';
import liverV196 from './adapters/liver-v196.js';
import endoQuantV197 from './adapters/endo-quant-v197.js';
import subspecialtyV198 from './adapters/subspecialty-v198.js';
import myeloidPrognosisV199 from './adapters/myeloid-prognosis-v199.js';
import critcareSeverityV200 from './adapters/critcare-severity-v200.js';
import hepatologyGibleedV201 from './adapters/hepatology-gibleed-v201.js';
import cvriskEnginesV202 from './adapters/cvrisk-engines-v202.js';
import periopFrailtyV203 from './adapters/periop-frailty-v203.js';
import nephroFluidsV204 from './adapters/nephro-fluids-v204.js';
import pulmCopdV205 from './adapters/pulm-copd-v205.js';
import tbiStrokeV206 from './adapters/tbi-stroke-v206.js';
import resusTraumaV207 from './adapters/resus-trauma-v207.js';
import nutritionMaternalV208 from './adapters/nutrition-maternal-v208.js';
import cardiologyRiskV209 from './adapters/cardiology-risk-v209.js';
import strokePrognosisV210 from './adapters/stroke-prognosis-v210.js';
import hemeOncRiskV211 from './adapters/heme-onc-risk-v211.js';
import hepFibrosisPortalV212 from './adapters/hep-fibrosis-portal-v212.js';
import acuteInjuryV213 from './adapters/acute-injury-v213.js';
import cardiologyRiskV214 from './adapters/cardiology-risk-v214.js';
import riskScoresV215 from './adapters/risk-scores-v215.js';
import hemePrognosticV216 from './adapters/heme-prognostic-v216.js';
import strokeRiskV217 from './adapters/stroke-risk-v217.js';
import edDecisionV218 from './adapters/ed-decision-v218.js';
import metabolicHepaticV219 from './adapters/metabolic-hepatic-v219.js';
import hepatologyPrognosisV220 from './adapters/hepatology-prognosis-v220.js';
import pulmonaryRiskV221 from './adapters/pulmonary-risk-v221.js';
import rheumClassificationV222 from './adapters/rheum-classification-v222.js';
import dermatologyV223 from './adapters/dermatology-v223.js';
import neurologyV224 from './adapters/neurology-v224.js';
import obgynV225 from './adapters/obgyn-v225.js';
import nephrologyV226 from './adapters/nephrology-v226.js';
import mixedV227 from './adapters/mixed-v227.js';
import mixedV228 from './adapters/mixed-v228.js';
import hematologyV229 from './adapters/hematology-v229.js';
import inflamV230 from './adapters/inflam-v230.js';
import prognosticV231 from './adapters/prognostic-v231.js';
import coagscoreV232 from './adapters/coagscore-v232.js';
import estimatorsV233 from './adapters/estimators-v233.js';
import dermscoreV234 from './adapters/dermscore-v234.js';
import painscoreV235 from './adapters/painscore-v235.js';
import ophthoV236 from './adapters/ophtho-v236.js';
import cardioechoV237 from './adapters/cardioecho-v237.js';
import anthroV238 from './adapters/anthro-v238.js';
import gisurgV239 from './adapters/gisurg-v239.js';
import rehabV240 from './adapters/rehab-v240.js';
import geriV241 from './adapters/geri-v241.js';
import environV242 from './adapters/environ-v242.js';
import entsleepV243 from './adapters/entsleep-v243.js';
import sportsmskV244 from './adapters/sportsmsk-v244.js';
import hemedermV245 from './adapters/hemederm-v245.js';
import ibdV246 from './adapters/ibd-v246.js';
import pedstoxV247 from './adapters/pedstox-v247.js';
import woundidV248 from './adapters/woundid-v248.js';
import renalpulmV249 from './adapters/renalpulm-v249.js';
import obgynV250 from './adapters/obgyn-v250.js';
import cardiometabV251 from './adapters/cardiometab-v251.js';
import orthospineV252 from './adapters/orthospine-v252.js';
import radmeasureV253 from './adapters/radmeasure-v253.js';
import enturopsychV254 from './adapters/enturopsych-v254.js';
import riskscoresV255 from './adapters/riskscores-v255.js';
import rheumcritV256 from './adapters/rheumcrit-v256.js';
import diveV257 from './adapters/dive-v257.js';
import clinical from './adapters/clinical.js';
import clinicalV4 from './adapters/clinical-v4.js';
import clinicalV5 from './adapters/clinical-v5.js';
import clinicalV6 from './adapters/clinical-v6.js';
import clinicalV7 from './adapters/clinical-v7.js';
import clinicalV8 from './adapters/clinical-v8.js';
import scoringV4 from './adapters/scoring-v4.js';
import scoringV6 from './adapters/scoring-v6.js';
import medicationV4 from './adapters/medication-v4.js';
import medicationV5 from './adapters/medication-v5.js';
import field from './adapters/field.js';
import idcritV99 from './adapters/idcrit-v99.js';
import scoringV5 from './adapters/scoring-v5.js';
import renalV277 from './adapters/renal-v277.js';
import fibrosisV275 from './adapters/fibrosis-v275.js';
import nutritionV276 from './adapters/nutrition-v276.js';
import proteinsV274 from './adapters/proteins-v274.js';
import metabolicV273 from './adapters/metabolic-v273.js';
import anthroV272 from './adapters/anthro-v272.js';
import lipidsV271 from './adapters/lipids-v271.js';
import adiposityV270 from './adapters/adiposity-v270.js';
import metabolicV269 from './adapters/metabolic-v269.js';
import inflamV267 from './adapters/inflam-v267.js';
import inflamV268 from './adapters/inflam-v268.js';
import pedsSepsisV278 from './adapters/peds-sepsis-v278.js';
import rccPrognosisV279 from './adapters/rcc-prognosis-v279.js';
import rheumFnV280 from './adapters/rheum-fn-v280.js';
import hccSurveillanceV281 from './adapters/hcc-surveillance-v281.js';
import transfusionV292 from './adapters/transfusion-v292.js';
import fastDementiaV294 from './adapters/fast-dementia-v294.js';
import gdsV295 from './adapters/gds-v295.js';
import benzoEquivV296 from './adapters/benzo-equiv-v296.js';
import nerveInjuryV297 from './adapters/nerve-injury-v297.js';
import concussionRtsV298 from './adapters/concussion-rts-v298.js';
import cosyntropinV299 from './adapters/cosyntropin-v299.js';
import avFistulaV300 from './adapters/av-fistula-v300.js';
import drSeverityV301 from './adapters/dr-severity-v301.js';
import isisV302 from './adapters/isis-v302.js';
import anaphylaxisV303 from './adapters/anaphylaxis-v303.js';
import dstV304 from './adapters/dst-v304.js';
import crsV305 from './adapters/crs-v305.js';
import icansV306 from './adapters/icans-v306.js';
import dmeV307 from './adapters/dme-v307.js';
import concussionRtlV308 from './adapters/concussion-rtl-v308.js';
import gvhdV309 from './adapters/gvhd-v309.js';
import cholangitisV310 from './adapters/cholangitis-v310.js';
import cholecystitisV311 from './adapters/cholecystitis-v311.js';
import cholangitisDxV312 from './adapters/cholangitis-dx-v312.js';
import cholecystitisDxV313 from './adapters/cholecystitis-dx-v313.js';
import deauvilleV314 from './adapters/deauville-v314.js';
import jonesV315 from './adapters/jones-v315.js';
import goldAbeV316 from './adapters/gold-abe-v316.js';
import cdiSeverityV317 from './adapters/cdi-severity-v317.js';
import laEsophagitisV318 from './adapters/la-esophagitis-v318.js';
import ccsAnginaV319 from './adapters/ccs-angina-v319.js';
import clavienDindoV320 from './adapters/clavien-dindo-v320.js';
import hincheyV321 from './adapters/hinchey-v321.js';
import biRadsV322 from './adapters/bi-rads-v322.js';
import siewertV323 from './adapters/siewert-v323.js';
import wexnerV324 from './adapters/wexner-v324.js';
import lungRadsV325 from './adapters/lung-rads-v325.js';
import oRadsV326 from './adapters/o-rads-v326.js';
import liRadsV327 from './adapters/li-rads-v327.js';
import montrealIbdV328 from './adapters/montreal-ibd-v328.js';
import parisClassificationV329 from './adapters/paris-classification-v329.js';
import nottinghamNpiV330 from './adapters/nottingham-npi-v330.js';
import fitzpatrickV331 from './adapters/fitzpatrick-v331.js';
import haggittV332 from './adapters/haggitt-v332.js';
import kikuchiV333 from './adapters/kikuchi-v333.js';
import kudoV334 from './adapters/kudo-v334.js';
import niceV335 from './adapters/nice-v335.js';
import jnetV336 from './adapters/jnet-v336.js';
import outerbridgeV337 from './adapters/outerbridge-v337.js';
import icrsV338 from './adapters/icrs-v338.js';
import cormackLehaneV339 from './adapters/cormack-lehane-v339.js';
import clarkLevelV340 from './adapters/clark-level-v340.js';
import masonRadialHeadV341 from './adapters/mason-radial-head-v341.js';
import hawkinsTalarV342 from './adapters/hawkins-talar-v342.js';
import sandersCalcanealV343 from './adapters/sanders-calcaneal-v343.js';
import ficatArletV344 from './adapters/ficat-arlet-v344.js';
import lichtmanKienbockV345 from './adapters/lichtman-kienbock-v345.js';
import catterallPerthesV346 from './adapters/catterall-perthes-v346.js';
import herringPillarV347 from './adapters/herring-pillar-v347.js';
import strasbergBdiV348 from './adapters/strasberg-bdi-v348.js';
import fazekasV349 from './adapters/fazekas-v349.js';
import tscherneClosedV350 from './adapters/tscherne-closed-v350.js';
import goligherHemorrhoidsV351 from './adapters/goligher-hemorrhoids-v351.js';
import lanskyV352 from './adapters/lansky-v352.js';
import croweDdhV353 from './adapters/crowe-ddh-v353.js';
import tonnisHipOaV354 from './adapters/tonnis-hip-oa-v354.js';
import lachmanAclV355 from './adapters/lachman-acl-v355.js';
import ceapVenousV356 from './adapters/ceap-venous-v356.js';
import nyhaClassV357 from './adapters/nyha-class-v357.js';
import ramsaySedationV358 from './adapters/ramsay-sedation-v358.js';
import pressureInjuryStageV359 from './adapters/pressure-injury-stage-v359.js';
import kwbRetinopathyV360 from './adapters/kwb-retinopathy-v360.js';
import tannerStagingV361 from './adapters/tanner-staging-v361.js';
import forresterHemodynamicV362 from './adapters/forrester-hemodynamic-v362.js';
import shafferAngleV363 from './adapters/shaffer-angle-v363.js';
import casTedV364 from './adapters/cas-ted-v364.js';
import pragueBarrettV365 from './adapters/prague-barrett-v365.js';
import neckZoneV366 from './adapters/neck-zone-v366.js';
import pasSwallowV367 from './adapters/pas-swallow-v367.js';
import rossHfPedsV368 from './adapters/ross-hf-peds-v368.js';
import nohriaStevensonV369 from './adapters/nohria-stevenson-v369.js';
import hartofilakidisDdhV370 from './adapters/hartofilakidis-ddh-v370.js';
import cRadsV371 from './adapters/c-rads-v371.js';
import cadRadsV372 from './adapters/cad-rads-v372.js';
import niRadsV373 from './adapters/ni-rads-v373.js';
import pauwelsFemoralNeckV374 from './adapters/pauwels-femoral-neck-v374.js';
import pipkinFemoralHeadV375 from './adapters/pipkin-femoral-head-v375.js';
import denisSacralV376 from './adapters/denis-sacral-v376.js';
import gartlandSupracondylarV377 from './adapters/gartland-supracondylar-v377.js';
import delbetFemoralNeckV378 from './adapters/delbet-femoral-neck-v378.js';
import tilePelvicV379 from './adapters/tile-pelvic-v379.js';
import youngBurgessV380 from './adapters/young-burgess-v380.js';
import winquistHansenV381 from './adapters/winquist-hansen-v381.js';
import eichenholtzCharcotV382 from './adapters/eichenholtz-charcot-v382.js';
import risserSignV383 from './adapters/risser-sign-v383.js';
import spetzlerPonceV384 from './adapters/spetzler-ponce-v384.js';
import schwabEnglandV385 from './adapters/schwab-england-v385.js';
import piraniClubfootV386 from './adapters/pirani-clubfoot-v386.js';
import dimeglioClubfootV387 from './adapters/dimeglio-clubfoot-v387.js';
import brodskyTonsilV388 from './adapters/brodsky-tonsil-v388.js';
import koosSchwannomaV389 from './adapters/koos-schwannoma-v389.js';
import knospAdenomaV390 from './adapters/knosp-adenoma-v390.js';
import hardyAdenomaV391 from './adapters/hardy-adenoma-v391.js';
import laurenGastricV393 from './adapters/lauren-gastric-v393.js';
import borrmannGastricV394 from './adapters/borrmann-gastric-v394.js';
import parksFistulaV395 from './adapters/parks-fistula-v395.js';
import sieversBavV396 from './adapters/sievers-bav-v396.js';
import elKhouryArV397 from './adapters/el-khoury-ar-v397.js';
import carpentierMrV398 from './adapters/carpentier-mr-v398.js';
import bismuthCorletteV399 from './adapters/bismuth-corlette-v399.js';
import nyhusHerniaV400 from './adapters/nyhus-hernia-v400.js';
import zargarCausticV401 from './adapters/zargar-caustic-v401.js';
import laugeHansenV402 from './adapters/lauge-hansen-v402.js';
import berndtHartyV403 from './adapters/berndt-harty-v403.js';
import reganMorreyV404 from './adapters/regan-morrey-v404.js';
import savaryMillerV405 from './adapters/savary-miller-v405.js';
import leFortV406 from './adapters/le-fort-v406.js';
import steinbergAvnV407 from './adapters/steinberg-avn-v407.js';
import meyersMckeeverV408 from './adapters/meyers-mckeever-v408.js';
import idebergGlenoidV409 from './adapters/ideberg-glenoid-v409.js';
import andersonDalonzoV410 from './adapters/anderson-dalonzo-v410.js';
import levineEdwardsV411 from './adapters/levine-edwards-v411.js';
import lisfrancMyersonV412 from './adapters/lisfranc-myerson-v412.js';
import seinsheimerSubtrochV413 from './adapters/seinsheimer-subtroch-v413.js';
import mayfieldPerilunateV414 from './adapters/mayfield-perilunate-v414.js';
import geisslerCarpalV415 from './adapters/geissler-carpal-v415.js';
import russeScaphoidV416 from './adapters/russe-scaphoid-v416.js';
import wasselThumbV417 from './adapters/wassel-thumb-v417.js';
import milchCondyleV418 from './adapters/milch-condyle-v418.js';
import cottonMyerV419 from './adapters/cotton-myer-v419.js';
import friedmanTongueV420 from './adapters/friedman-tongue-v420.js';
import sunAcCellV421 from './adapters/sun-ac-cell-v421.js';
import sunAcFlareV422 from './adapters/sun-ac-flare-v422.js';
import marshOberhuberV423 from './adapters/marsh-oberhuber-v423.js';
import bethesdaThyroidV424 from './adapters/bethesda-thyroid-v424.js';
import vurGradeV425 from './adapters/vur-grade-v425.js';
import gellCoombsV426 from './adapters/gell-coombs-v426.js';
import vaughanWilliamsV427 from './adapters/vaughan-williams-v427.js';
import mrcPowerV428 from './adapters/mrc-power-v428.js';
import sarnatHieV429 from './adapters/sarnat-hie-v429.js';
import papileIvhV430 from './adapters/papile-ivh-v430.js';
import bellNecV431 from './adapters/bell-nec-v431.js';
import badenWalkerV432 from './adapters/baden-walker-v432.js';
import modicChangesV433 from './adapters/modic-changes-v433.js';
import pfirrmannDiscV434 from './adapters/pfirrmann-disc-v434.js';
import vanHerickV435 from './adapters/van-herick-v435.js';
import bifflBcviV436 from './adapters/biffl-bcvi-v436.js';
import goutallierV437 from './adapters/goutallier-v437.js';
import eatonLittlerV438 from './adapters/eaton-littler-v438.js';
import hamadaV439 from './adapters/hamada-v439.js';
import barrowCcfV440 from './adapters/barrow-ccf-v440.js';
import bordenDavfV441 from './adapters/borden-davf-v441.js';
import zabramskiV442 from './adapters/zabramski-v442.js';
import kadishV443 from './adapters/kadish-v443.js';
import mccormickV444 from './adapters/mccormick-v444.js';
import atlantaPancreatitisV445 from './adapters/atlanta-pancreatitis-v445.js';
import ropStageV446 from './adapters/rop-stage-v446.js';
import andersonMontesanoV447 from './adapters/anderson-montesano-v447.js';
import traynelisV448 from './adapters/traynelis-v448.js';
import fieldingHawkinsV449 from './adapters/fielding-hawkins-v449.js';
import reidBronchiectasisV450 from './adapters/reid-bronchiectasis-v450.js';
import sadeRetractionV451 from './adapters/sade-retraction-v451.js';
import brookerV452 from './adapters/brooker-v452.js';
import badoV454 from './adapters/bado-v454.js';
import nunleyVertulloV455 from './adapters/nunley-vertullo-v455.js';
import leddyPackerV456 from './adapters/leddy-packer-v456.js';
import stulbergV457 from './adapters/stulberg-v457.js';
import boydGriffinV458 from './adapters/boyd-griffin-v458.js';
import thompsonEpsteinV459 from './adapters/thompson-epstein-v459.js';
import ennekingV460 from './adapters/enneking-v460.js';
import debakeyV461 from './adapters/debakey-v461.js';
import gmfcsV462 from './adapters/gmfcs-v462.js';
import waldenstromPerthesV463 from './adapters/waldenstrom-perthes-v463.js';
import crawfordTaaaV464 from './adapters/crawford-taaa-v464.js';
import stameyIncontinenceV465 from './adapters/stamey-incontinence-v465.js';
import letournelAcetabulumV466 from './adapters/letournel-acetabulum-v466.js';
import bromageScaleV467 from './adapters/bromage-scale-v467.js';
import brouetCryoglobulinemiaV468 from './adapters/brouet-cryoglobulinemia-v468.js';
import steinbrockerRaV469 from './adapters/steinbrocker-ra-v469.js';
import larsenRaV470 from './adapters/larsen-ra-v470.js';
import gassMacularHoleV471 from './adapters/gass-macular-hole-v471.js';
import yerdelPvtV472 from './adapters/yerdel-pvt-v472.js';
import todaniCholedochalV473 from './adapters/todani-choledochal-v473.js';
import rastelliAvsdV474 from './adapters/rastelli-avsd-v474.js';
import glogauPhotoagingV475 from './adapters/glogau-photoaging-v475.js';
import nashMoeRotationV476 from './adapters/nash-moe-rotation-v476.js';
import sfuHydronephrosisV477 from './adapters/sfu-hydronephrosis-v477.js';
import spauldingClassificationV478 from './adapters/spaulding-classification-v478.js';
import spitzAtresiaV479 from './adapters/spitz-atresia-v479.js';
import ahlbackKneeOaV480 from './adapters/ahlback-knee-oa-v480.js';
import wiltseSpondylolisthesisV481 from './adapters/wiltse-spondylolisthesis-v481.js';
import russellTaylorSubtrochV482 from './adapters/russell-taylor-subtroch-v482.js';
import vancouverPeriprostheticV483 from './adapters/vancouver-periprosthetic-v483.js';
import barrackCementV484 from './adapters/barrack-cement-v484.js';
import dejourTrochleaV485 from './adapters/dejour-trochlea-v485.js';
import samilsonPrietoV486 from './adapters/samilson-prieto-v486.js';
import rockwoodAcV487 from './adapters/rockwood-ac-v487.js';
import biglianiAcromionV488 from './adapters/bigliani-acromion-v488.js';
import fernandezRadiusV489 from './adapters/fernandez-radius-v489.js';
import ruediAllgowerPilonV490 from './adapters/ruedi-allgower-pilon-v490.js';
import severinDdhV491 from './adapters/severin-ddh-v491.js';
import hattrupJohnsonV492 from './adapters/hattrup-johnson-v492.js';
import lownEctopyV493 from './adapters/lown-ectopy-v493.js';
import intermacsProfileV494 from './adapters/intermacs-profile-v494.js';
import ranawatMyelopathyV495 from './adapters/ranawat-myelopathy-v495.js';
import lodwickGradeV496 from './adapters/lodwick-grade-v496.js';
import schobingerAvmV497 from './adapters/schobinger-avm-v497.js';
import narakasObppV498 from './adapters/narakas-obpp-v498.js';
import dorrFemurV499 from './adapters/dorr-femur-v499.js';
import tegnerActivityV500 from './adapters/tegner-activity-v500.js';
import ludwigHairlossV501 from './adapters/ludwig-hairloss-v501.js';
import norwoodHairlossV502 from './adapters/norwood-hairloss-v502.js';
import simpsonMeningiomaV503 from './adapters/simpson-meningioma-v503.js';
import metavirFibrosisV504 from './adapters/metavir-fibrosis-v504.js';
import metavirActivityV505 from './adapters/metavir-activity-v505.js';
import jergerTympanogramV506 from './adapters/jerger-tympanogram-v506.js';
import vhi10V508 from './adapters/vhi10-v508.js';
import sunnybrookFacialV509 from './adapters/sunnybrook-facial-v509.js';
import banffTcmrV510 from './adapters/banff-tcmr-v510.js';
import crafftV511 from './adapters/crafft-v511.js';
import vaizeyV512 from './adapters/vaizey-v512.js';
import asrsV513 from './adapters/asrs-v513.js';
import ymrsV514 from './adapters/ymrs-v514.js';
import simpsonAngusV515 from './adapters/simpson-angus-v515.js';
import asthmaControlTestV516 from './adapters/asthma-control-test-v516.js';
import pippV517 from './adapters/pipp-v517.js';
import childhoodActV518 from './adapters/childhood-act-v518.js';
import eckardtV519 from './adapters/eckardt-v519.js';
import spigelmanV520 from './adapters/spigelman-v520.js';
import pcPtsd5V521 from './adapters/pc-ptsd5-v521.js';
import pcdaiV522 from './adapters/pcdai-v522.js';
import scaddingV523 from './adapters/scadding-v523.js';
import capdV525 from './adapters/capd-v525.js';
import grayWealeV524 from './adapters/gray-weale-v524.js';
import nsofaV526 from './adapters/nsofa-v526.js';
import wayneIndexV527 from './adapters/wayne-index-v527.js';
import mestCV528 from './adapters/mest-c-v528.js';
import thwaitesV529 from './adapters/thwaites-v529.js';
import vesikariV530 from './adapters/vesikari-v530.js';
import ehitV531 from './adapters/ehit-v531.js';
import columbiaFsgsV532 from './adapters/columbia-fsgs-v532.js';
import renalAnginaV533 from './adapters/renal-angina-v533.js';
import ridleyJoplingV534 from './adapters/ridley-jopling-v534.js';
import capthusV535 from './adapters/capthus-v535.js';
import hardmanV536 from './adapters/hardman-v536.js';
import alsfrsRV537 from './adapters/alsfrs-r-v537.js';
import neosV538 from './adapters/neos-v538.js';
import islLymphedemaV539 from './adapters/isl-lymphedema-v539.js';
import ishltRejectionV540 from './adapters/ishlt-rejection-v540.js';
import rachs1V541 from './adapters/rachs1-v541.js';
import twstrsSeverityV542 from './adapters/twstrs-severity-v542.js';
import saveScoreV543 from './adapters/save-score-v543.js';
import nemsV544 from './adapters/nems-v544.js';
import palmCoeinV545 from './adapters/palm-coein-v545.js';
import rasrmStageV546 from './adapters/rasrm-stage-v546.js';
import brueV547 from './adapters/brue-v547.js';
import ppmEoaiV548 from './adapters/ppm-eoai-v548.js';
import poseidonV549 from './adapters/poseidon-v549.js';
import glassStageV550 from './adapters/glass-stage-v550.js';
import irecistV551 from './adapters/irecist-v551.js';
import snot22V552 from './adapters/snot22-v552.js';
import puqe24V553 from './adapters/puqe24-v553.js';
import gagsV554 from './adapters/gags-v554.js';
import thiV555 from './adapters/thi-v555.js';
import vasiV556 from './adapters/vasi-v556.js';
import mswatV557 from './adapters/mswat-v557.js';
import osdiV558 from './adapters/osdi-v558.js';
import erezDicV559 from './adapters/erez-dic-v559.js';
import anaqeebAeegV560 from './adapters/anaqeeb-aeeg-v560.js';
import spadiV561 from './adapters/spadi-v561.js';
import scpPushingV562 from './adapters/scp-pushing-v562.js';
import mayoAdpkdV563 from './adapters/mayo-adpkd-v563.js';
import propkdV564 from './adapters/propkd-v564.js';
import lupusNephritisIndicesV565 from './adapters/lupus-nephritis-indices-v565.js';
import nihCpsiV566 from './adapters/nih-cpsi-v566.js';
import igcccgV567 from './adapters/igcccg-v567.js';
import thakarAkiV568 from './adapters/thakar-aki-v568.js';
import gappV569 from './adapters/gapp-v569.js';
import globalArdsV570 from './adapters/global-ards-v570.js';
import eFacedV571 from './adapters/e-faced-v571.js';
import heavenCriteriaV572 from './adapters/heaven-criteria-v572.js';
import mapiAsthmaV573 from './adapters/mapi-asthma-v573.js';
import compera2V574 from './adapters/compera-2-v574.js';
import peradeniyaOpV575 from './adapters/peradeniya-op-v575.js';
import ablettTetanusV576 from './adapters/ablett-tetanus-v576.js';
import magicGvhdV577 from './adapters/magic-gvhd-v577.js';
import nancyIndexV578 from './adapters/nancy-index-v578.js';
import robartsIndexV579 from './adapters/robarts-index-v579.js';
import ehraAfV580 from './adapters/ehra-af-v580.js';
import shanghaiBrugadaV581 from './adapters/shanghai-brugada-v581.js';
import hlh2004V582 from './adapters/hlh-2004-v582.js';
import nacAttrStageV583 from './adapters/nac-attr-stage-v583.js';
import ebmtScoreV584 from './adapters/ebmt-score-v584.js';
import rucamV585 from './adapters/rucam-v585.js';
import upToSevenV586 from './adapters/up-to-seven-v586.js';
import qpittV587 from './adapters/qpitt-v587.js';
import bolognaPorV588 from './adapters/bologna-por-v588.js';
import sternbachV589 from './adapters/sternbach-v589.js';
import ffs1996V590 from './adapters/ffs-1996-v590.js';
import heffnerV591 from './adapters/heffner-v591.js';
import amsterdamIiV592 from './adapters/amsterdam-ii-v592.js';
import bethesdaV593 from './adapters/bethesda-v593.js';
import arcHbrV594 from './adapters/arc-hbr-v594.js';
import acefV595 from './adapters/acef-v595.js';
import lepineV596 from './adapters/lepine-v596.js';
import panc3V597 from './adapters/panc3-v597.js';
import jtaThyroidStormV598 from './adapters/jta-thyroid-storm-v598.js';
import myxedemaComaV599 from './adapters/myxedema-coma-v599.js';
import fisherGradeV600 from './adapters/fisher-grade-v600.js';
import pollockFlickingerV601 from './adapters/pollock-flickinger-v601.js';
import vrasV602 from './adapters/vras-v602.js';
import bauerScoreV603 from './adapters/bauer-score-v603.js';
import bilskyEsccV604 from './adapters/bilsky-escc-v604.js';
import harringtonAcetabularV605 from './adapters/harrington-acetabular-v605.js';
import katagiriV606 from './adapters/katagiri-v606.js';
import sartoriusHsV607 from './adapters/sartorius-hs-v607.js';
import zulewskiV608 from './adapters/zulewski-v608.js';
import hijdraV609 from './adapters/hijdra-v609.js';
import edinburghCaaV610 from './adapters/edinburgh-caa-v610.js';
import friedFrailtyV611 from './adapters/fried-frailty-v611.js';
import utDiabeticFootV612 from './adapters/ut-diabetic-foot-v612.js';
import pedisV613 from './adapters/pedis-v613.js';
import ocularTraumaScoreV614 from './adapters/ocular-trauma-score-v614.js';
import aredsV615 from './adapters/areds-v615.js';
import frisenV616 from './adapters/frisen-v616.js';
import whoMucositisV617 from './adapters/who-mucositis-v617.js';
import erefsV618 from './adapters/erefs-v618.js';
import tbTesting from './adapters/tb-testing.js';
import labInterpret from './adapters/lab-interpret.js';
import decisionRulesV258 from './adapters/decision-rules-v258.js';
import pneumoniaRiskV260 from './adapters/pneumonia-risk-v260.js';
import acuteAbdomenV261 from './adapters/acute-abdomen-v261.js';
import pediatricAcuteV262 from './adapters/pediatric-acute-v262.js';
import respiratoryMaternalV263 from './adapters/respiratory-maternal-v263.js';
import massiveTransfusionV265 from './adapters/massive-transfusion-v265.js';
import rccPrognosisV266 from './adapters/rcc-prognosis-v266.js';
import billingV83 from './adapters/billing-v83.js';
import billingV78 from './adapters/billing-v78.js';
import billingV79 from './adapters/billing-v79.js';
import billingV80 from './adapters/billing-v80.js';
import billingV81 from './adapters/billing-v81.js';
import billingV82 from './adapters/billing-v82.js';
import codingV5 from './adapters/coding-v5.js';
import opsV63 from './adapters/ops-v63.js';
import regulatory from './adapters/regulatory.js';
import unitConvert from './adapters/unit-convert.js';
import doseSchedule from './adapters/dose-schedule.js';
import insulinDrip from './adapters/insulin-drip.js';
import pregDating from './adapters/preg-dating.js';
import takayasuV638 from './adapters/takayasu-v638.js';
import gpaV639 from './adapters/gpa-v639.js';
import mpaV640 from './adapters/mpa-v640.js';
import egpaV641 from './adapters/egpa-v641.js';
import yamaguchiV642 from './adapters/yamaguchi-v642.js';
import oswestryV643 from './adapters/oswestry-v643.js';
import slumsV644 from './adapters/slums-v644.js';
import cheopsV645 from './adapters/cheops-v645.js';
import mccormackV646 from './adapters/mccormack-v646.js';
import schenckV647 from './adapters/schenck-v647.js';
import weissV648 from './adapters/weiss-v648.js';
import nottinghamGradeV649 from './adapters/nottingham-grade-v649.js';
import fnclccGradeV651 from './adapters/fnclcc-grade-v651.js';
import vanNuysVnpiV652 from './adapters/van-nuys-vnpi-v652.js';
import whoIsupRenalGradeV653 from './adapters/who-isup-renal-grade-v653.js';
import peritonealCancerIndexV654 from './adapters/peritoneal-cancer-index-v654.js';
import completenessCytoreductionV655 from './adapters/completeness-cytoreduction-v655.js';
import isgpsPopfV656 from './adapters/isgps-popf-v656.js';
import isglsPhlfV657 from './adapters/isgls-phlf-v657.js';
import isglsBileLeakV658 from './adapters/isgls-bile-leak-v658.js';
import isgpsDgeV659 from './adapters/isgps-dge-v659.js';
import passPheoV660 from './adapters/pass-pheo-v660.js';
import pushToolV662 from './adapters/push-tool-v662.js';
import lichtigerIndexV663 from './adapters/lichtiger-index-v663.js';
import diastolicFunctionAseV664 from './adapters/diastolic-function-ase-v664.js';
import clevelandConstipationV665 from './adapters/cleveland-constipation-v665.js';
import vhwgHerniaV666 from './adapters/vhwg-hernia-v666.js';
import fgsiV667 from './adapters/fgsi-v667.js';
import cacAgatstonV668 from './adapters/cac-agatston-v668.js';
import walterIndexV669 from './adapters/walter-index-v669.js';
import ottawaBowelPrepV670 from './adapters/ottawa-bowel-prep-v670.js';
import acrEularBooleanV671 from './adapters/acr-eular-boolean-v671.js';
import mdaPsoriaticV672 from './adapters/mda-psoriatic-v672.js';
import heckerlingPneumoniaV673 from './adapters/heckerling-pneumonia-v673.js';
import osiOnychomycosisV674 from './adapters/osi-onychomycosis-v674.js';
import asrmManiaV675 from './adapters/asrm-mania-v675.js';
import lundKennedyV676 from './adapters/lund-kennedy-v676.js';
import mcmahonRhabdoV677 from './adapters/mcmahon-rhabdo-v677.js';
import meld3V678 from './adapters/meld3-v678.js';
import gerdqV679 from './adapters/gerdq-v679.js';
import kobayashiKawasakiV680 from './adapters/kobayashi-kawasaki-v680.js';
import sanoKawasakiV681 from './adapters/sano-kawasaki-v681.js';
import wangBronchiolitisV682 from './adapters/wang-bronchiolitis-v682.js';
import effectiveOsmolalityV683 from './adapters/effective-osmolality-v683.js';
import fractionalExcretionPotassiumV684 from './adapters/fractional-excretion-potassium-v684.js';
import freeAndrogenIndexV685 from './adapters/free-androgen-index-v685.js';
import ucsfHccV686 from './adapters/ucsf-hcc-v686.js';
import elementalIronIngestedV687 from './adapters/elemental-iron-ingested-v687.js';
import downtonFallRiskV688 from './adapters/downton-fall-risk-v688.js';
import elderlyMobilityScaleV689 from './adapters/elderly-mobility-scale-v689.js';
import edmontonFrailScaleV690 from './adapters/edmonton-frail-scale-v690.js';
import posasObserverScarV691 from './adapters/posas-observer-scar-v691.js';
import conleyFallRiskV692 from './adapters/conley-fall-risk-v692.js';
import interchestV693 from './adapters/interchest-v693.js';
import cobbAngleV694 from './adapters/cobb-angle-v694.js';
import manningIbsV695 from './adapters/manning-ibs-v695.js';
import framinghamHfCriteriaV696 from './adapters/framingham-hf-criteria-v696.js';
import qcsiV698 from './adapters/qcsi-v698.js';
import fabV699 from './adapters/fab-v699.js';
import maltIpiV700 from './adapters/malt-ipi-v700.js';
import cts6V773 from './adapters/cts6-v773.js';
import bctqV774 from './adapters/bctq-v774.js';
import pfdi20V775 from './adapters/pfdi20-v775.js';
import pfiq7V776 from './adapters/pfiq7-v776.js';
import awolV777 from './adapters/awol-v777.js';
import sixcitV778 from './adapters/sixcit-v778.js';
import schofieldV779 from './adapters/schofield-v779.js';
import cbiV780 from './adapters/cbi-v780.js';
import startbackV781 from './adapters/startback-v781.js';
import fabqV782 from './adapters/fabq-v782.js';
import posasPatientScarV783 from './adapters/posas-patient-scar-v783.js';
import griffithVtV784 from './adapters/griffith-vt-v784.js';
import olbiV785 from './adapters/olbi-v785.js';
import arvcTfcV786 from './adapters/arvc-tfc-v786.js';
import atrialEnlargementV787 from './adapters/atrial-enlargement-v787.js';
import intertakV788 from './adapters/intertak-v788.js';
import pericarditisV789 from './adapters/pericarditis-v789.js';
import lakeLouiseCmrV790 from './adapters/lake-louise-cmr-v790.js';
import cardiacSarcoidosisV791 from './adapters/cardiac-sarcoidosis-v791.js';
import rudasV792 from './adapters/rudas-v792.js';
import simpleShoulderTestV793 from './adapters/simple-shoulder-test-v793.js';
import furstRatioV794 from './adapters/furst-ratio-v794.js';
import misCV795 from './adapters/mis-c-v795.js';
import euTiradsV796 from './adapters/eu-tirads-v796.js';
import nenWhoGradeV797 from './adapters/nen-who-grade-v797.js';
import rtaTypeV798 from './adapters/rta-type-v798.js';
import caineWernickeV799 from './adapters/caine-wernicke-v799.js';
import hughesGbsV800 from './adapters/hughes-gbs-v800.js';
import hpaGlaucomaV801 from './adapters/hpa-glaucoma-v801.js';
import gardnerRobertsonV802 from './adapters/gardner-robertson-v802.js';
import anaphylaxisCriteriaV803 from './adapters/anaphylaxis-criteria-v803.js';
import romeEcopdV804 from './adapters/rome-ecopd-v804.js';
import amtsV805 from './adapters/amts-v805.js';
import pss10V806 from './adapters/pss10-v806.js';
import chicagoAchalasiaV807 from './adapters/chicago-achalasia-v807.js';
import hrsAkiV808 from './adapters/hrs-aki-v808.js';
import forrestClassificationV809 from './adapters/forrest-classification-v809.js';
import mallampatiV810 from './adapters/mallampati-v810.js';
import goldCoastAlsV811 from './adapters/gold-coast-als-v811.js';
import leipzigWilsonV812 from './adapters/leipzig-wilson-v812.js';
import systemicMastocytosisV813 from './adapters/systemic-mastocytosis-v813.js';
import clusterHeadacheIchd3V814 from './adapters/cluster-headache-ichd3-v814.js';
import migraineIchd3V815 from './adapters/migraine-ichd3-v815.js';
import mohIchd3V816 from './adapters/moh-ichd3-v816.js';
import trigeminalNeuralgiaIchd3V817 from './adapters/trigeminal-neuralgia-ichd3-v817.js';
import tensionHeadacheIchd3V818 from './adapters/tension-headache-ichd3-v818.js';
import indomethacinHeadacheIchd3V819 from './adapters/indomethacin-headache-ichd3-v819.js';
import sunctSunaIchd3V820 from './adapters/sunct-suna-ichd3-v820.js';
import ghentMarfanV821 from './adapters/ghent-marfan-v821.js';
import heds2017V822 from './adapters/heds-2017-v822.js';
import nmosd2015V823 from './adapters/nmosd-2015-v823.js';
import autoimmuneEncephalitisV824 from './adapters/autoimmune-encephalitis-v824.js';
import igg4Rd2020V825 from './adapters/igg4-rd-2020-v825.js';
import phHemodynamics2022V826 from './adapters/ph-hemodynamics-2022-v826.js';
import ntmPulmonaryV827 from './adapters/ntm-pulmonary-v827.js';
import cfDiagnosisV828 from './adapters/cf-diagnosis-v828.js';
import ohsDiagnosisV829 from './adapters/ohs-diagnosis-v829.js';
import aatDeficiencyV830 from './adapters/aat-deficiency-v830.js';
import quinteroTttsV831 from './adapters/quintero-ttts-v831.js';
import tripleIV832 from './adapters/triple-i-v832.js';
import figoPasV833 from './adapters/figo-pas-v833.js';
import poiDiagnosisV834 from './adapters/poi-diagnosis-v834.js';
import acromegalyBiochemV835 from './adapters/acromegaly-biochem-v835.js';
import fourTsHitV836 from './adapters/four-ts-hit-v836.js';
import masldCriteriaV837 from './adapters/masld-criteria-v837.js';
import clinicalObesityV838 from './adapters/clinical-obesity-v838.js';
import afStages2023V839 from './adapters/af-stages-2023-v839.js';
import hfEfClassificationV840 from './adapters/hf-ef-classification-v840.js';
import diabetesDiagnosisV841 from './adapters/diabetes-diagnosis-v841.js';
import hfStagesAbcdV842 from './adapters/hf-stages-abcd-v842.js';
import bpCategoriesV843 from './adapters/bp-categories-v843.js';
import aorticStenosisStageV844 from './adapters/aortic-stenosis-stage-v844.js';
import mitralStenosisStageV845 from './adapters/mitral-stenosis-stage-v845.js';
import aorticRegurgitationStageV846 from './adapters/aortic-regurgitation-stage-v846.js';
import mitralRegurgitationStageV847 from './adapters/mitral-regurgitation-stage-v847.js';
import tricuspidRegurgitationStageV848 from './adapters/tricuspid-regurgitation-stage-v848.js';
import secondaryMitralRegurgitationStageV849 from './adapters/secondary-mitral-regurgitation-stage-v849.js';
import ropeScoreV850 from './adapters/rope-score-v850.js';
import rassiChagasV851 from './adapters/rassi-chagas-v851.js';
import sbpAsciticFluidV852 from './adapters/sbp-ascitic-fluid-v852.js';
import constrictivePericarditisEchoV853 from './adapters/constrictive-pericarditis-echo-v853.js';
import gastricEmptyingScintigraphyV854 from './adapters/gastric-emptying-scintigraphy-v854.js';
import narcolepsyCriteriaV855 from './adapters/narcolepsy-criteria-v855.js';
import rlsCriteriaV856 from './adapters/rls-criteria-v856.js';
import aomCriteriaV857 from './adapters/aom-criteria-v857.js';
import whoHearingGradeV858 from './adapters/who-hearing-grade-v858.js';
import priapismGasV859 from './adapters/priapism-gas-v859.js';
import mhGradingScaleV860 from './adapters/mh-grading-scale-v860.js';
import seaGuidelineV861 from './adapters/sea-guideline-v861.js';
import mchatV862 from './adapters/mchat-v862.js';
import leadV863 from './adapters/lead-v863.js';
import methemoglobinV864 from './adapters/methemoglobin-v864.js';
import carboxyhemoglobinV865 from './adapters/carboxyhemoglobin-v865.js';
import brosetV866 from './adapters/broset-v866.js';
import whoSevereMalariaV867 from './adapters/who-severe-malaria-v867.js';
import pertussisCaseDefV868 from './adapters/pertussis-case-def-v868.js';
import eortcMsgIfdV869 from './adapters/eortc-msg-ifd-v869.js';
import nmsCriteriaV870 from './adapters/nms-criteria-v870.js';
import measlesCaseDefV872 from './adapters/measles-case-def-v872.js';
import lymeTwoTierV873 from './adapters/lyme-two-tier-v873.js';
import clabsiLcbiV874 from './adapters/clabsi-lcbi-v874.js';
import cautiNhsnV875 from './adapters/cauti-nhsn-v875.js';
import nhsnVaeV876 from './adapters/nhsn-vae-v876.js';
import ishooAngioedemaV877 from './adapters/ishoo-angioedema-v877.js';
import membranousRiskV878 from './adapters/membranous-risk-v878.js';
import cancerCachexiaV879 from './adapters/cancer-cachexia-v879.js';
import ewgsop2V880 from './adapters/ewgsop2-v880.js';
import vitaminDLevelV881 from './adapters/vitamin-d-level-v881.js';
import polypSurveillanceV882 from './adapters/polyp-surveillance-v882.js';
import ipmnFukuokaV883 from './adapters/ipmn-fukuoka-v883.js';
import eatSleepConsoleV884 from './adapters/eat-sleep-console-v884.js';
import nioshLiftingV885 from './adapters/niosh-lifting-v885.js';
import noiseExposureV886 from './adapters/noise-exposure-v886.js';
import hivPepOccupationalV887 from './adapters/hiv-pep-occupational-v887.js';
import fenoV888 from './adapters/feno-v888.js';
import homeOxygenV889 from './adapters/home-oxygen-v889.js';
import methacholineV890 from './adapters/methacholine-v890.js';
import pefZonesV891 from './adapters/pef-zones-v891.js';
import lvpAlbuminV892 from './adapters/lvp-albumin-v892.js';
import tryptaseV894 from './adapters/tryptase-v894.js';
import gadoliniumNsfV895 from './adapters/gadolinium-nsf-v895.js';
import lastLipidV896 from './adapters/last-lipid-v896.js';
import preopFastingV897 from './adapters/preop-fasting-v897.js';
import pciSurgeryTimingV898 from './adapters/pci-surgery-timing-v898.js';
import periopBridgingV899 from './adapters/periop-bridging-v899.js';
import skinTearV900 from './adapters/skin-tear-v900.js';
import iadGlobiadV901 from './adapters/iad-globiad-v901.js';
import marsiV902 from './adapters/marsi-v902.js';
import cuffLeakV903 from './adapters/cuff-leak-v903.js';
import dkaResolutionV905 from './adapters/dka-resolution-v905.js';
import tacoTraliV906 from './adapters/taco-trali-v906.js';
import vodSosV907 from './adapters/vod-sos-v907.js';
import hysLawV908 from './adapters/hys-law-v908.js';
import udcaResponseV909 from './adapters/udca-response-v909.js';
import kingsCollegeNonApapV910 from './adapters/kings-college-nonapap-v910.js';
import cgvhdSeverityV911 from './adapters/cgvhd-severity-v911.js';
import nichdFhrV912 from './adapters/nichd-fhr-v912.js';
import ipassHandoffV916 from './adapters/ipass-handoff-v916.js';
import whoSurgicalChecklistV917 from './adapters/who-surgical-checklist-v917.js';
import fmeaRpnV918 from './adapters/fmea-rpn-v918.js';
import justCultureV919 from './adapters/just-culture-v919.js';
import referenceChangeValueV920 from './adapters/reference-change-value-v920.js';
import sigmaMetricV921 from './adapters/sigma-metric-v921.js';
import cohensKappaV922 from './adapters/cohens-kappa-v922.js';
import biologicalVariationGoalsV923 from './adapters/biological-variation-goals-v923.js';
import blandAltmanV924 from './adapters/bland-altman-v924.js';
import deltaCheckV925 from './adapters/delta-check-v925.js';
import airwayResistanceV927 from './adapters/airway-resistance-v927.js';
import autoPeepV928 from './adapters/auto-peep-v928.js';
import hepaticIronIndexV932 from './adapters/hepatic-iron-index-v932.js';
import vexusV958 from './adapters/vexus-v958.js';
import sowsV1061 from './adapters/sows-v1061.js';
import sowsSubjectiveV1062 from './adapters/sows-subjective-v1062.js';
import parklandGallbladderV1240 from './adapters/parkland-gallbladder-v1240.js';
import nassarGallbladderV1240 from './adapters/nassar-gallbladder-v1240.js';
import aastCholecystitisV1240 from './adapters/aast-cholecystitis-v1240.js';
import csendesMirizziV1240 from './adapters/csendes-mirizzi-v1240.js';
import aoSpineTlV1241 from './adapters/ao-spine-tl-v1241.js';
import aoSpineSubaxialV1241 from './adapters/ao-spine-subaxial-v1241.js';
import herbertScaphoidV1241 from './adapters/herbert-scaphoid-v1241.js';
import lenkeScoliosisV1241 from './adapters/lenke-scoliosis-v1241.js';
import stanfordDissectionV1242 from './adapters/stanford-dissection-v1242.js';
import ecstCarotidV1242 from './adapters/ecst-carotid-v1242.js';
import endoleakTypeV1242 from './adapters/endoleak-type-v1242.js';
import rutherfordAliV1242 from './adapters/rutherford-ali-v1242.js';
import sarinGastricVaricesV1243 from './adapters/sarin-gastric-varices-v1243.js';
import hillGradeV1243 from './adapters/hill-grade-v1243.js';
import hepatopulmonarySyndromeV1243 from './adapters/hepatopulmonary-syndrome-v1243.js';
import portopulmonaryHypertensionV1243 from './adapters/portopulmonary-hypertension-v1243.js';
import syphilisSerologySequenceV1400 from './adapters/syphilis-serology-sequence-v1400.js';
import congenitalSyphilisScenarioV1400 from './adapters/congenital-syphilis-scenario-v1400.js';
import hbvSerologyV1400 from './adapters/hbv-serology-v1400.js';
import hcvTestSequenceV1400 from './adapters/hcv-test-sequence-v1400.js';
import caAdultTbRiskV1400 from './adapters/ca-adult-tb-risk-v1400.js';
import ltbiRegimenDosingV1400 from './adapters/ltbi-regimen-dosing-v1400.js';
import txEmergencyDetentionClockV1389 from './adapters/tx-emergency-detention-clock-v1389.js';
import txProtectiveCustodyHearingClockV1389 from './adapters/tx-protective-custody-hearing-clock-v1389.js';
import nyMhlHoldClockV1389 from './adapters/ny-mhl-hold-clock-v1389.js';
import njCivilCommitmentClockV1389 from './adapters/nj-civil-commitment-clock-v1389.js';
import ca5150HoldTimelineV1389 from './adapters/ca-5150-hold-timeline-v1389.js';
import caEdPsychDetention1799V1389 from './adapters/ca-ed-psych-detention-1799-v1389.js';
import ca5585MinorHoldV1389 from './adapters/ca-5585-minor-hold-v1389.js';
import pmpCheckRequiredV1393 from './adapters/pmp-check-required-v1393.js';
import acuteOpioidRxLimitV1393 from './adapters/acute-opioid-rx-limit-v1393.js';
import txAprnPaControlledDelegationV1393 from './adapters/tx-aprn-pa-controlled-delegation-v1393.js';
import nurseLicenseTrainingRequirementsV1397 from './adapters/nurse-license-training-requirements-v1397.js';
import caNp103104TrackerV1397 from './adapters/ca-np-103-104-tracker-v1397.js';
import txPrescriptiveAuthorityAgreementV1397 from './adapters/tx-prescriptive-authority-agreement-v1397.js';
import mandatedReportRouterV1395 from './adapters/mandated-report-router-v1395.js';
import nyHivHcvTestOfferV1395 from './adapters/ny-hiv-hcv-test-offer-v1395.js';
import caAdverseEvent1279V1395 from './adapters/ca-adverse-event-1279-v1395.js';
import txSaForensicExamWindowV1395 from './adapters/tx-sa-forensic-exam-window-v1395.js';
import minorSelfConsentV1395 from './adapters/minor-self-consent-v1395.js';
import nyAotKendrasLawV1390 from './adapters/ny-aot-kendras-law-v1390.js';
import caGraveDisabilitySb43V1390 from './adapters/ca-grave-disability-sb43-v1390.js';
import caCareCourtEligibilityV1390 from './adapters/ca-care-court-eligibility-v1390.js';
import txEmergencyDetentionCriteriaV1390 from './adapters/tx-emergency-detention-criteria-v1390.js';
import nyFhcdaSurrogateV1391 from './adapters/ny-fhcda-surrogate-v1391.js';
import caSurrogateDecisionmakerV1391 from './adapters/ca-surrogate-decisionmaker-v1391.js';
import txSurrogateConsentHierarchyV1391 from './adapters/tx-surrogate-consent-hierarchy-v1391.js';
import nyHealthCareProxyCheckV1391 from './adapters/ny-health-care-proxy-check-v1391.js';
import nyMolstChecklistRouterV1391 from './adapters/ny-molst-checklist-router-v1391.js';
import txOohDnrValidityV1391 from './adapters/tx-ooh-dnr-validity-v1391.js';
import txInHospitalDnrPathwayV1391 from './adapters/tx-in-hospital-dnr-pathway-v1391.js';
import nyMaidTimelineV1392 from './adapters/ny-maid-timeline-v1392.js';
import njMaidTimelineV1392 from './adapters/nj-maid-timeline-v1392.js';
import caEoloaTimelineV1392 from './adapters/ca-eoloa-timeline-v1392.js';
import txEthicsReviewTimelineV1392 from './adapters/tx-ethics-review-timeline-v1392.js';
import njDeathReligiousExemptionV1392 from './adapters/nj-death-religious-exemption-v1392.js';
import txDeathCertDeadlineV1392 from './adapters/tx-death-cert-deadline-v1392.js';
import prenatalInfectionScreeningScheduleV1394 from './adapters/prenatal-infection-screening-schedule-v1394.js';
import nysNewbornScreenPlannerV1394 from './adapters/nys-newborn-screen-planner-v1394.js';
import txNeonatalLevelMatchV1394 from './adapters/tx-neonatal-level-match-v1394.js';
import txMaternalLevelReferenceV1394 from './adapters/tx-maternal-level-reference-v1394.js';
import caSafeSurrenderV1394 from './adapters/ca-safe-surrender-v1394.js';
import caApotCalculatorV1399 from './adapters/ca-apot-calculator-v1399.js';
import caHomelessDischarge12625V1399 from './adapters/ca-homeless-discharge-1262-5-v1399.js';
import aqiPm25V1398 from './adapters/aqi-pm25-v1398.js';
import caloshaOutdoorHeatV1398 from './adapters/calosha-outdoor-heat-v1398.js';
import caloshaIndoorHeatV1398 from './adapters/calosha-indoor-heat-v1398.js';
import caloshaWildfireSmokeV1398 from './adapters/calosha-wildfire-smoke-v1398.js';
import caValleyFeverTestPromptV1398 from './adapters/ca-valley-fever-test-prompt-v1398.js';
import npep2025V1401 from './adapters/npep-2025-v1401.js';
import doxyPepV1401 from './adapters/doxy-pep-v1401.js';
import strongyloidesPresumptiveV1401 from './adapters/strongyloides-presumptive-v1401.js';
import adultEttDepthV1412 from './adapters/adult-ett-depth-v1412.js';
import nasalO2Fio2V1413 from './adapters/nasal-o2-fio2-v1413.js';
import blood4hWindowV1414 from './adapters/blood-4h-window-v1414.js';
import hvpgV1416 from './adapters/hvpg-v1416.js';
import snyderSlapV1417 from './adapters/snyder-slap-v1417.js';
import paproskyAcetabularV1418 from './adapters/paprosky-acetabular-v1418.js';
import allenFergusonV1419 from './adapters/allen-ferguson-v1419.js';
import paproskyFemoralV1420 from './adapters/paprosky-femoral-v1420.js';
import johnsonStromFlatfootV1421 from './adapters/johnson-strom-flatfoot-v1421.js';
import lawrenceBotte5thMtV1422 from './adapters/lawrence-botte-5th-mt-v1422.js';
import piresInterprostheticV1423 from './adapters/pires-interprosthetic-v1423.js';
import aospineSacralV1424 from './adapters/aospine-sacral-v1424.js';
import ellmanPartialRcV1425 from './adapters/ellman-partial-rc-v1425.js';
import isakosMeniscalV1426 from './adapters/isakos-meniscal-v1426.js';
import mcphersonPjiV1427 from './adapters/mcpherson-pji-v1427.js';
import neerDistalClavicleV1428 from './adapters/neer-distal-clavicle-v1428.js';
import nerotSirveauxV1429 from './adapters/nerot-sirveaux-v1429.js';
import sdsgSpondylolisthesisV1430 from './adapters/sdsg-spondylolisthesis-v1430.js';
import watsonSlacV1431 from './adapters/watson-slac-v1431.js';
import disabilityRatingScaleV1433 from './adapters/disability-rating-scale-v1433.js';
import c2hestV1434 from './adapters/c2hest-v1434.js';
import rcvs2V1436 from './adapters/rcvs2-v1436.js';
import ukeldV1438 from './adapters/ukeld-v1438.js';
import uterineActivityV1439 from './adapters/uterine-activity-v1439.js';
import strongkidsV1440 from './adapters/strongkids-v1440.js';
import wellensCriteriaV1441 from './adapters/wellens-criteria-v1441.js';
import kyotoGastritisV1442 from './adapters/kyoto-gastritis-v1442.js';
import deWinterPatternV1443 from './adapters/de-winter-pattern-v1443.js';
import kanavelSignsV1444 from './adapters/kanavel-signs-v1444.js';
import ngTubeLengthV1445 from './adapters/ng-tube-length-v1445.js';
import hypoglycemiaLevelV1446 from './adapters/hypoglycemia-level-v1446.js';
import cpakV1447 from './adapters/cpak-v1447.js';
import abcPsiV1448 from './adapters/abc-psi-v1448.js';
import collinRcV1449 from './adapters/collin-rc-v1449.js';
import cognardDavfV1450 from './adapters/cognard-davf-v1450.js';
import raymondRoyV1451 from './adapters/raymond-roy-v1451.js';
import pcAspectsV1452 from './adapters/pc-aspects-v1452.js';
import maxIchV1453 from './adapters/max-ich-v1453.js';
import powersRatioV1454 from './adapters/powers-ratio-v1454.js';
import hakkiValveAreaV1455 from './adapters/hakki-valve-area-v1455.js';
import msuDiscHerniationV1468 from './adapters/msu-disc-herniation-v1468.js';
import blackburnePeelV1469 from './adapters/blackburne-peel-v1469.js';
import lateralCenterEdgeAngleV1470 from './adapters/lateral-center-edge-angle-v1470.js';
import gmiV1471 from './adapters/gmi-v1471.js';
import cgmTimeInRangeV1472 from './adapters/cgm-time-in-range-v1472.js';
import glycemiaRiskIndexV1473 from './adapters/glycemia-risk-index-v1473.js';
import mrecistV1475 from './adapters/mrecist-v1475.js';
import asasIbpV1476 from './adapters/asas-ibp-v1476.js';
import robinsonClavicleV1479 from './adapters/robinson-clavicle-v1479.js';
import periodontitisStageGradeV1480 from './adapters/periodontitis-stage-grade-v1480.js';
import bpePeriodontalV1481 from './adapters/bpe-periodontal-v1481.js';
import cairoRecessionV1482 from './adapters/cairo-recession-v1482.js';
import ohiSV1483 from './adapters/ohi-s-v1483.js';
import deanFluorosisCfiV1484 from './adapters/dean-fluorosis-cfi-v1484.js';
import icdasCariesV1485 from './adapters/icdas-caries-v1485.js';
import paiPeriapicalV1486 from './adapters/pai-periapical-v1486.js';
import jemtPapillaV1487 from './adapters/jemt-papilla-v1487.js';
import nordlandTarnowPapillaV1488 from './adapters/nordland-tarnow-papilla-v1488.js';
import periImplantStatusV1489 from './adapters/peri-implant-status-v1489.js';
import hampFurcationV1490 from './adapters/hamp-furcation-v1490.js';
import pufaIndexV1491 from './adapters/pufa-index-v1491.js';
import boltonRatioV1492 from './adapters/bolton-ratio-v1492.js';
import eichnerIndexV1493 from './adapters/eichner-index-v1493.js';
import kotlowAnkyloglossiaV1494 from './adapters/kotlow-ankyloglossia-v1494.js';
import ohatOralHealthV1495 from './adapters/ohat-oral-health-v1495.js';
import tureskyPlaqueV1496 from './adapters/turesky-plaque-v1496.js';
import veauCleftV1497 from './adapters/veau-cleft-v1497.js';
import essexLoprestiCalcanealV1498 from './adapters/essex-lopresti-calcaneal-v1498.js';
import paedDeliriumV1499 from './adapters/paed-delirium-v1499.js';
import watchaEmergenceV1570 from './adapters/watcha-emergence-v1570.js';
import glenoidTrackV1571 from './adapters/glenoid-track-v1571.js';
import thomazeauOccupationV1572 from './adapters/thomazeau-occupation-v1572.js';
import partdAppealsV1503 from './adapters/partd-appeals-v1503.js';
import maAppealsV1503 from './adapters/ma-appeals-v1503.js';
import erisaClaimClockV1503 from './adapters/erisa-claim-clock-v1503.js';
import acaExternalReviewV1503 from './adapters/aca-external-review-v1503.js';
import medicaidAppealClockV1503 from './adapters/medicaid-appeal-clock-v1503.js';
import qioDischargeAppealV1503 from './adapters/qio-discharge-appeal-v1503.js';
import authRunoutV1502 from './adapters/auth-runout-v1502.js';
import medicareFfsPaRequired from './adapters/medicare-ffs-pa-required.js';
import authUnitsRequestV1502 from './adapters/auth-units-request-v1502.js';
import quantityLimitCheckV1502 from './adapters/quantity-limit-check-v1502.js';
import medicarePenaltiesV1507 from './adapters/medicare-penalties-v1507.js';
import cobraClockV1507 from './adapters/cobra-clock-v1507.js';
import medicareEnrollmentWindowV1507 from './adapters/medicare-enrollment-window-v1507.js';
import acaSepWindowV1507 from './adapters/aca-sep-window-v1507.js';
import medicaidWorkRequirementV1507 from './adapters/medicaid-work-requirement-v1507.js';
import csDispensingV1511 from './adapters/cs-dispensing-v1511.js';
import daysSupplyV1511 from './adapters/days-supply-v1511.js';
import postAcuteClocksV1514 from './adapters/post-acute-clocks-v1514.js';
import incomeScreensV1506 from './adapters/income-screens-v1506.js';
import marketplaceCreditV1506 from './adapters/marketplace-credit-v1506.js';
import partdCostsV1506 from './adapters/partd-costs-v1506.js';
import copayCardV1506 from './adapters/copay-card-v1506.js';
import mfpPricesV1506 from './adapters/mfp-prices-v1506.js';
import hospitalFapV1508 from './adapters/hospital-fap-v1508.js';
import vialRoundingV1512 from './adapters/vial-rounding-v1512.js';
import rateEscalationV1512 from './adapters/rate-escalation-v1512.js';
import doseCalendarV1512 from './adapters/dose-calendar-v1512.js';
import appealPathV1505 from './adapters/appeal-path-v1505.js';
import preventiveCostShareCheck from './adapters/preventive-cost-share-check.js';
import dpcHsaCheck from './adapters/dpc-hsa-check.js';
import hsaPredeductibleCheck from './adapters/hsa-predeductible-check.js';
import maCriteriaCheck from './adapters/ma-criteria-check.js';
import payerPolicyDiff from './adapters/payer-policy-diff.js';
import paMetricsCompare from './adapters/pa-metrics-compare.js';
import pdcStarV1513 from './adapters/pdc-star-v1513.js';
import imidRemsV1511 from './adapters/imid-rems-v1511.js';
import benefitsV1505 from './adapters/benefits-v1505.js';
import therapyCostV1510 from './adapters/therapy-cost-v1510.js';
import denialNextStepV1516 from './adapters/denial-next-step-v1516.js';
import requestLettersV1504 from './adapters/request-letters-v1504.js';
import mfpRefundV1510 from './adapters/mfp-refund-v1510.js';
import pbmReimbursementV1510 from './adapters/pbm-reimbursement-v1510.js';
import nadacMargin from './adapters/nadac-margin.js';
import aspPayment from './adapters/asp-payment.js';
import chairDayPlanner from './adapters/chair-day-planner.js';
import partBDrugCoinsurance from './adapters/part-b-drug-coinsurance.js';
import partBOrD from './adapters/part-b-or-d.js';
import lcdDiagnosisCheck from './adapters/lcd-diagnosis-check.js';
import pharmacySpreadCheck from './adapters/pharmacy-spread-check.js';
import claimsPctMedicare from './adapters/claims-pct-medicare.js';
import preventiveOwed from './adapters/preventive-owed.js';
import whoAnemiaHbV1550 from './adapters/who-anemia-hb-v1550.js';
import wastingClassifyV1548 from './adapters/wasting-classify-v1548.js';
import actWeightBandDoseV1551 from './adapters/act-weight-band-dose-v1551.js';
import severeMalariaInjectableV1551 from './adapters/severe-malaria-injectable-v1551.js';
import rectalArtesunatePrereferralV1551 from './adapters/rectal-artesunate-prereferral-v1551.js';
import malariaPregnancyTreatmentV1551 from './adapters/malaria-pregnancy-treatment-v1551.js';
import imciOrsPlanV1546 from './adapters/imci-ors-plan-v1546.js';
import choleraRehydrationV1560 from './adapters/cholera-rehydration-v1560.js';
import wbct20V1555 from './adapters/wbct20-v1555.js';
import whoRabiesPepV1557 from './adapters/who-rabies-pep-v1557.js';
import pphWho2025V1558 from './adapters/pph-who-2025-v1558.js';
import laborCareGuideAlertV1558 from './adapters/labor-care-guide-alert-v1558.js';
import vitaminADoseChildV1550 from './adapters/vitamin-a-dose-child-v1550.js';
import arpraziquantelDoseV1562 from './adapters/arpraziquantel-dose-v1562.js';
import chagasStageTreatmentV1563 from './adapters/chagas-stage-treatment-v1563.js';
import infantArvProphylaxisV1554 from './adapters/infant-arv-prophylaxis-v1554.js';
import whoPediatricArvDoseV1554 from './adapters/who-pediatric-arv-dose-v1554.js';
import newbornTemperatureWhoV1559 from './adapters/newborn-temperature-who-v1559.js';
import newbornHypoglycemiaWhoV1559 from './adapters/newborn-hypoglycemia-who-v1559.js';
import cutaneousLeishmaniasisAmericasV1563 from './adapters/cutaneous-leishmaniasis-americas-v1563.js';
import imciOralDrugBandsV1546 from './adapters/imci-oral-drug-bands-v1546.js';
import imciPrereferralInjectablesV1546 from './adapters/imci-prereferral-injectables-v1546.js';
import visceralLeishmaniasis2026V1563 from './adapters/visceral-leishmaniasis-2026-v1563.js';
import brazilSnakebiteAntivenomV1556 from './adapters/brazil-snakebite-antivenom-v1556.js';
import leeWhiteClottingTimeV1556 from './adapters/lee-white-clotting-time-v1556.js';
import brazilScorpionAntivenomV1556 from './adapters/brazil-scorpion-antivenom-v1556.js';
import brazilSpiderAntivenomV1556 from './adapters/brazil-spider-antivenom-v1556.js';
import brazilLonomiaAntivenomV1556 from './adapters/brazil-lonomia-antivenom-v1556.js';
import ironSupplementWhoV1550 from './adapters/iron-supplement-who-v1550.js';
import trachomaGradeV1561 from './adapters/trachoma-grade-v1561.js';
import opAtropineTitrationV1556 from './adapters/op-atropine-titration-v1556.js';
import scorpionGradeIndiaV1556 from './adapters/scorpion-grade-india-v1556.js';
import helminthIntensityV1562 from './adapters/helminth-intensity-v1562.js';
import schistoCommunityTreatmentV1562 from './adapters/schisto-community-treatment-v1562.js';
import lfMdaRegimenV1562 from './adapters/lf-mda-regimen-v1562.js';
import cysticEchinococcosisStageV1562 from './adapters/cystic-echinococcosis-stage-v1562.js';
import hatTreatmentV1563 from './adapters/hat-treatment-v1563.js';
import arbovirusAdmissionCheckV1563 from './adapters/arbovirus-admission-check-v1563.js';
import chikungunyaCaseDefV1563 from './adapters/chikungunya-case-def-v1563.js';
import zikaCaseDefV1563 from './adapters/zika-case-def-v1563.js';
import yellowFeverCaseDefV1563 from './adapters/yellow-fever-case-def-v1563.js';
import meningitisWho2025V1560 from './adapters/meningitis-who-2025-v1560.js';
import scrubTyphusIcmrV1560 from './adapters/scrub-typhus-icmr-v1560.js';
import buruliUlcerCategoryV1561 from './adapters/buruli-ulcer-category-v1561.js';
import yawsTestAndTreatV1561 from './adapters/yaws-test-and-treat-v1561.js';
import leprosyReactionPrednisoloneV1561 from './adapters/leprosy-reaction-prednisolone-v1561.js';
import leprosyDisabilityGradeV1561 from './adapters/leprosy-disability-grade-v1561.js';
import scabiesDiagnosisMdaV1561 from './adapters/scabies-diagnosis-mda-v1561.js';
import filarialLymphedemaStageV1561 from './adapters/filarial-lymphedema-stage-v1561.js';
import nomaStageV1561 from './adapters/noma-stage-v1561.js';
import whoHivStagingV1554 from './adapters/who-hiv-staging-v1554.js';
import whoAdvancedHivV1554 from './adapters/who-advanced-hiv-v1554.js';
import cragScreenFluconazoleV1554 from './adapters/crag-screen-fluconazole-v1554.js';
import infantHivTestScheduleV1554 from './adapters/infant-hiv-test-schedule-v1554.js';
import vivaxRadicalCureV1552 from './adapters/vivax-radical-cure-v1552.js';
import snakeAntivenomIndicationV1555 from './adapters/snake-antivenom-indication-v1555.js';
import snakebiteSyndromeV1555 from './adapters/snakebite-syndrome-v1555.js';
import antivenomRepeatV1555 from './adapters/antivenom-repeat-v1555.js';
import snakeNeostigmineTrialV1555 from './adapters/snake-neostigmine-trial-v1555.js';
import whoTptDoseV1553 from './adapters/who-tpt-dose-v1553.js';
import tb4MonthEligibilityV1553 from './adapters/tb-4-month-eligibility-v1553.js';
import leprosyClassifyMdtV1561 from './adapters/leprosy-classify-mdt-v1561.js';
import leprosyPepRifampicinV1561 from './adapters/leprosy-pep-rifampicin-v1561.js';
import whoCotrimoxazoleV1554 from './adapters/who-cotrimoxazole-v1554.js';
import diphtheriaAntitoxinDoseV1560 from './adapters/diphtheria-antitoxin-dose-v1560.js';
import entericFeverRegimenV1560 from './adapters/enteric-fever-regimen-v1560.js';
import whoAncScheduleV1559 from './adapters/who-anc-schedule-v1559.js';
import tdPregnancyScheduleV1559 from './adapters/td-pregnancy-schedule-v1559.js';
import newbornSizeCategoryV1559 from './adapters/newborn-size-category-v1559.js';
import f75FeedVolumeV1549 from './adapters/f75-feed-volume-v1549.js';
import f100RutfAmountV1549 from './adapters/f100-rutf-amount-v1549.js';
import samEmergencyFluidsV1549 from './adapters/sam-emergency-fluids-v1549.js';
import samWeightGainV1549 from './adapters/sam-weight-gain-v1549.js';
import primaquineSingleLowDoseV1552 from './adapters/primaquine-single-low-dose-v1552.js';
import iptpSpScheduleV1552 from './adapters/iptp-sp-schedule-v1552.js';
import smcSpaqDoseV1552 from './adapters/smc-spaq-dose-v1552.js';
import dewormingDoseWhoV1550 from './adapters/deworming-dose-who-v1550.js';
import foodborneTrematodeTreatmentV1564 from './adapters/foodborne-trematode-treatment-v1564.js';
import awareChildOralDoseV1564 from './adapters/aware-child-oral-dose-v1564.js';
import podoconiosisStageV1564 from './adapters/podoconiosis-stage-v1564.js';
import mtmServiceClockV1638 from './adapters/mtm-service-clock-v1638.js';
import opioidCyp2d6PediatricCheckV1640 from './adapters/opioid-cyp2d6-pediatric-check-v1640.js';
import dpydFluoropyrimidineDoseV1635 from './adapters/dpyd-fluoropyrimidine-dose-v1635.js';
import tpmtNudt15ThiopurineDoseV1635 from './adapters/tpmt-nudt15-thiopurine-dose-v1635.js';
import ugt1a1IrinotecanLabelV1635 from './adapters/ugt1a1-irinotecan-label-v1635.js';
import pgxDiplotypePhenotypeV1640 from './adapters/pgx-diplotype-phenotype-v1640.js';
import cyp2d6ActivityScoreV1640 from './adapters/cyp2d6-activity-score-v1640.js';
import cyp2d6PhenoconversionV1640 from './adapters/cyp2d6-phenoconversion-v1640.js';
import cpicGeneDrugV1640 from './adapters/cpic-gene-drug-v1640.js';
import pgxPanelReviewV1640 from './adapters/pgx-panel-review-v1640.js';
import hazardousDrugListCheckV1630 from './adapters/hazardous-drug-list-check-v1630.js';
import deaNumberCheckV1637 from './adapters/dea-number-check-v1637.js';
import siponimodCyp2c9DoseV1640 from './adapters/siponimod-cyp2c9-dose-v1640.js';
import eliglustatCyp2d6DoseV1640 from './adapters/eliglustat-cyp2d6-dose-v1640.js';
import pgxLabelDoseLimitV1640 from './adapters/pgx-label-dose-limit-v1640.js';
import partdConcurrentUseMeasuresV1638 from './adapters/partd-concurrent-use-measures-v1638.js';
import partdOpioidMeasuresV1638 from './adapters/partd-opioid-measures-v1638.js';
import glucoseSupplyQuantityCheckV1638 from './adapters/glucose-supply-quantity-check-v1638.js';
import supdMeasureV1638 from './adapters/supd-measure-v1638.js';
import laiAntipsychoticMissedDoseV1639 from './adapters/lai-antipsychotic-missed-dose-v1639.js';
import missedDoseLabelRuleV1639 from './adapters/missed-dose-label-rule-v1639.js';
import outOfFridgeDiscardDateV1639 from './adapters/out-of-fridge-discard-date-v1639.js';
import otcChildLabelDoseV1639 from './adapters/otc-child-label-dose-v1639.js';
import otcDailyMaxCheckV1639 from './adapters/otc-daily-max-check-v1639.js';
import depotInjectionWindowV1639 from './adapters/depot-injection-window-v1639.js';
import emergencyContraceptionWindowV1639 from './adapters/emergency-contraception-window-v1639.js';
import epinephrineDeviceWeightBandV1639 from './adapters/epinephrine-device-weight-band-v1639.js';
import nrtStepScheduleV1639 from './adapters/nrt-step-schedule-v1639.js';
import quantityToDispenseV1639 from './adapters/quantity-to-dispense-v1639.js';
import topicalQuantityFtuV1639 from './adapters/topical-quantity-ftu-v1639.js';
import oralSuspensionCourseV1639 from './adapters/oral-suspension-course-v1639.js';
import contraceptiveMissedPillV1639 from './adapters/contraceptive-missed-pill-v1639.js';
import contraceptionStartBackupV1639 from './adapters/contraception-start-backup-v1639.js';
import pharmacyEffectiveRateV1638 from './adapters/pharmacy-effective-rate-v1638.js';
import mtmEligibilityCheckV1638 from './adapters/mtm-eligibility-check-v1638.js';
import ccmTimeUnitsV1638 from './adapters/ccm-time-units-v1638.js';
import vaccineIntervalValidityV1638 from './adapters/vaccine-interval-validity-v1638.js';
import partdDmpCriteriaCheckV1638 from './adapters/partd-dmp-criteria-check-v1638.js';
import partdOpioidSafetyEditV1638 from './adapters/partd-opioid-safety-edit-v1638.js';
import partdDmpNoticeClockV1638 from './adapters/partd-dmp-notice-clock-v1638.js';
import ltcMrrTrackerV1638 from './adapters/ltc-mrr-tracker-v1638.js';
import partdDailyCostShareV1638 from './adapters/partd-daily-cost-share-v1638.js';
import partbSupplyDispensingFeeV1638 from './adapters/partb-supply-dispensing-fee-v1638.js';
import dmeposRefillWindowV1638 from './adapters/dmepos-refill-window-v1638.js';
import ltcShortCycleCheckV1638 from './adapters/ltc-short-cycle-check-v1638.js';
import partdPromptPayClockV1638 from './adapters/partd-prompt-pay-clock-v1638.js';
import partdInsulinCostCapV1638 from './adapters/partd-insulin-cost-cap-v1638.js';
import costOfDispensingV1638 from './adapters/cost-of-dispensing-v1638.js';
import medicaidFulCheckV1638 from './adapters/medicaid-ful-check-v1638.js';
import medicaidDrugPaymentCheckV1638 from './adapters/medicaid-drug-payment-check-v1638.js';
import partdTransitionFillV1638 from './adapters/partd-transition-fill-v1638.js';
import rxPricingMathV1638 from './adapters/rx-pricing-math-v1638.js';
import inventoryTurnsV1638 from './adapters/inventory-turns-v1638.js';
import medPassErrorRateV1638 from './adapters/med-pass-error-rate-v1638.js';
import psychotropicPrnClockV1638 from './adapters/psychotropic-prn-clock-v1638.js';
import gdrAttemptCheckV1638 from './adapters/gdr-attempt-check-v1638.js';
import ndcGtinConvertV1637 from './adapters/ndc-gtin-convert-v1637.js';
import gs1DrugBarcodeParserV1637 from './adapters/gs1-drug-barcode-parser-v1637.js';
import pppaSpecialPackagingCheckV1637 from './adapters/pppa-special-packaging-check-v1637.js';
import dscsaDispenserClocksV1637 from './adapters/dscsa-dispenser-clocks-v1637.js';
import dscsaSuspectSampleSizeV1637 from './adapters/dscsa-suspect-sample-size-v1637.js';
import dscsaSmallDispenserCheckV1637 from './adapters/dscsa-small-dispenser-check-v1637.js';
import unitDoseRepackExpiryV1637 from './adapters/unit-dose-repack-expiry-v1637.js';
import hwGeneratorCategoryV1637 from './adapters/hw-generator-category-v1637.js';
import csRecordRetentionV1637 from './adapters/cs-record-retention-v1637.js';
import csRxTransferCheckV1637 from './adapters/cs-rx-transfer-check-v1637.js';
import c2RxFormCheckV1637 from './adapters/c2-rx-form-check-v1637.js';
import otpAdmissionClockV1637 from './adapters/otp-admission-clock-v1637.js';
import oudTelemedicineRxWindowV1637 from './adapters/oud-telemedicine-rx-window-v1637.js';
import deaRegistrationRenewalV1637 from './adapters/dea-registration-renewal-v1637.js';
import csBiennialInventoryV1637 from './adapters/cs-biennial-inventory-v1637.js';
import dea222ValidityV1637 from './adapters/dea-222-validity-v1637.js';
import csTheftLossClockV1637 from './adapters/cs-theft-loss-clock-v1637.js';
import csFivePercentRuleV1637 from './adapters/cs-five-percent-rule-v1637.js';
import c5OtcSaleLimitV1637 from './adapters/c5-otc-sale-limit-v1637.js';
import otpTakeHomeLimitV1637 from './adapters/otp-take-home-limit-v1637.js';
import matInjectionAdminDeadlineV1637 from './adapters/mat-injection-admin-deadline-v1637.js';
import csDisposalClockV1637 from './adapters/cs-disposal-clock-v1637.js';
import cmeaSalesLimitV1637 from './adapters/cmea-sales-limit-v1637.js';
import antimicrobialDayCounterV1636 from './adapters/antimicrobial-day-counter-v1636.js';
import antibiogramBuilderV1636 from './adapters/antibiogram-builder-v1636.js';
import chelationDoseV1636 from './adapters/chelation-dose-v1636.js';
import medAdminWindowV1636 from './adapters/med-admin-window-v1636.js';
import surgicalProphylaxisRedoseV1636 from './adapters/surgical-prophylaxis-redose-v1636.js';
import nhsnSirV1655 from './adapters/nhsn-sir-v1655.js';
import handHygieneComplianceV1689 from './adapters/hand-hygiene-compliance-v1689.js';
import dalyV1690 from './adapters/daly-v1690.js';
import westgardMultiruleV1691 from './adapters/westgard-multirule-v1691.js';
import deviceUtilizationRatioV1655 from './adapters/device-utilization-ratio-v1655.js';
import deviceInfectionRateV1655 from './adapters/device-infection-rate-v1655.js';
import outbreakAttackRatesV1655 from './adapters/outbreak-attack-rates-v1655.js';
import hcpExposureClockV1655 from './adapters/hcp-exposure-clock-v1655.js';
import hcpIllnessReturnDateV1655 from './adapters/hcp-illness-return-date-v1655.js';
import oshaNoiseDoseV1656 from './adapters/osha-noise-dose-v1656.js';
import oshaStandardThresholdShiftV1656 from './adapters/osha-standard-threshold-shift-v1656.js';
import oshaLeadMedicalRemovalV1656 from './adapters/osha-lead-medical-removal-v1656.js';
import fmcsaBpCertificationV1656 from './adapters/fmcsa-bp-certification-v1656.js';
import fmcsaHearingStandardV1656 from './adapters/fmcsa-hearing-standard-v1656.js';
import oshaLeadAirbornePelShiftV1656 from './adapters/osha-lead-airborne-pel-shift-v1656.js';
import nursingHppdV1657 from './adapters/nursing-hppd-v1657.js';
import pbjHoursPerResidentDayV1657 from './adapters/pbj-hours-per-resident-day-v1657.js';
import pbjCaseMixAdjustedHoursV1657 from './adapters/pbj-case-mix-adjusted-hours-v1657.js';
import nursingHomeStaffingStarV1657 from './adapters/nursing-home-staffing-star-v1657.js';
import staffTurnoverRateV1657 from './adapters/staff-turnover-rate-v1657.js';
import fteFromHoursV1657 from './adapters/fte-from-hours-v1657.js';
import bedOccupancyAlosV1657 from './adapters/bed-occupancy-alos-v1657.js';
import overtimeAgencyShareV1657 from './adapters/overtime-agency-share-v1657.js';
import unitBudgetVarianceV1657 from './adapters/unit-budget-variance-v1657.js';
import caseMixIndexV1657 from './adapters/case-mix-index-v1657.js';
import edThroughputMeasuresV1657 from './adapters/ed-throughput-measures-v1657.js';
import staffingGridV1657 from './adapters/staffing-grid-v1657.js';
import leveyJenningsLimitsV1658 from './adapters/levey-jennings-limits-v1658.js';
import cliaPtAcceptanceV1658 from './adapters/clia-pt-acceptance-v1658.js';
import ptEventScoreV1658 from './adapters/pt-event-score-v1658.js';
import calibrationVerificationV1658 from './adapters/calibration-verification-v1658.js';
import turnaroundTimePercentileV1658 from './adapters/turnaround-time-percentile-v1658.js';
import incidencePrevalenceV1659 from './adapters/incidence-prevalence-v1659.js';
import mortalityMeasuresV1659 from './adapters/mortality-measures-v1659.js';
import ypllV1659 from './adapters/ypll-v1659.js';
import attributableProportionV1659 from './adapters/attributable-proportion-v1659.js';
import vaccineEffectivenessV1659 from './adapters/vaccine-effectiveness-v1659.js';
import smrV1659 from './adapters/smr-v1659.js';
import directAgeStandardizationV1659 from './adapters/direct-age-standardization-v1659.js';
import hardyWeinbergCarrierV1660 from './adapters/hardy-weinberg-carrier-v1660.js';
import residualCarrierRiskV1660 from './adapters/residual-carrier-risk-v1660.js';
import recessiveCoupleRiskV1660 from './adapters/recessive-couple-risk-v1660.js';
import xLinkedBayesRiskV1660 from './adapters/x-linked-bayes-risk-v1660.js';
import coefficientOfRelationshipV1660 from './adapters/coefficient-of-relationship-v1660.js';
import bayesRiskTableV1660 from './adapters/bayes-risk-table-v1660.js';
import acmgVariantClassifyV1697 from './adapters/acmg-variant-classify-v1697.js';
import maxCredibleAlleleFrequencyV1697 from './adapters/max-credible-allele-frequency-v1697.js';
import ddiStrengthClassifyV1699 from './adapters/ddi-strength-classify-v1699.js';
import doseHistoryLevelV1699 from './adapters/dose-history-level-v1699.js';
import twoCompartmentParamsV1699 from './adapters/two-compartment-params-v1699.js';
import emaxHillEffectV1699 from './adapters/emax-hill-effect-v1699.js';
import ddiBasicScreenV1700 from './adapters/ddi-basic-screen-v1700.js';
import ddiStaticAucrV1700 from './adapters/ddi-static-aucr-v1700.js';
import ddiCrIrPredictV1700 from './adapters/ddi-cr-ir-predict-v1700.js';
import enzymeRecoveryTimeV1700 from './adapters/enzyme-recovery-time-v1700.js';
import cypListCheckV1701 from './adapters/cyp-list-check-v1701.js';
import hrvTimeDomainV1704 from './adapters/hrv-time-domain-v1704.js';
import ectopyBurdenV1704 from './adapters/ectopy-burden-v1704.js';
import spo2ArmsAccuracyV1704 from './adapters/spo2-arms-accuracy-v1704.js';
import pwvCarotidFemoralV1704 from './adapters/pwv-carotid-femoral-v1704.js';
import hrvFrequencyDomainV1705 from './adapters/hrv-frequency-domain-v1705.js';
import eegBandPowerV1705 from './adapters/eeg-band-power-v1705.js';
import qrsDetectTraceV1706 from './adapters/qrs-detect-trace-v1706.js';
import tpaEligibilityV1708 from './adapters/tpa-eligibility-v1708.js';
import ischemiaTimeClockV1661 from './adapters/ischemia-time-clock-v1661.js';
import kdriKdpiV1717 from './adapters/kdri-kdpi-v1717.js';
import eptsScoreV1843 from './adapters/epts-score-v1843.js';
import sampleSizeV1769 from './adapters/sample-size-v1769.js';
import herdImmunityV1772 from './adapters/herd-immunity-v1772.js';
import donorRecipientSizeMatchV1661 from './adapters/donor-recipient-size-match-v1661.js';
import tMacsV1662 from './adapters/t-macs-v1662.js';
import adjustedPatientDaysV1636 from './adapters/adjusted-patient-days-v1636.js';
import auRateSaarV1636 from './adapters/au-rate-saar-v1636.js';
import cdiLabidCategoryV1636 from './adapters/cdi-labid-category-v1636.js';
import dddRateV1636 from './adapters/ddd-rate-v1636.js';
import botulismAntitoxinDoseV1636 from './adapters/botulism-antitoxin-dose-v1636.js';
import passiveImmunizationDoseV1636 from './adapters/passive-immunization-dose-v1636.js';
import pralidoximeDoseV1636 from './adapters/pralidoxime-dose-v1636.js';
import rsiDoseSheetV1636 from './adapters/rsi-dose-sheet-v1636.js';
import usAntivenomDoseV1636 from './adapters/us-antivenom-dose-v1636.js';
import thrombolyticDoseV1636 from './adapters/thrombolytic-dose-v1636.js';
import flumazenilLadderV1636 from './adapters/flumazenil-ladder-v1636.js';
import neostigmineReversalDoseV1636 from './adapters/neostigmine-reversal-dose-v1636.js';
import deferoxamineAcuteIronV1636 from './adapters/deferoxamine-acute-iron-v1636.js';
import nacOralRegimenV1636 from './adapters/nac-oral-regimen-v1636.js';
import fomepizoleScheduleV1636 from './adapters/fomepizole-schedule-v1636.js';
import dantroleneMhVialsV1636 from './adapters/dantrolene-mh-vials-v1636.js';
import chemoDoseVerifyV1635 from './adapters/chemo-dose-verify-v1635.js';
import relativeDoseIntensityV1635 from './adapters/relative-dose-intensity-v1635.js';
import chemoOrganLabelDoseV1635 from './adapters/chemo-organ-label-dose-v1635.js';
import chatelutCarboplatinV1635 from './adapters/chatelut-carboplatin-v1635.js';
import desensitization12StepV1635 from './adapters/desensitization-12-step-v1635.js';
import cumulativeDoseLimitV1635 from './adapters/cumulative-dose-limit-v1635.js';
import esaChemoDoseAdjustV1635 from './adapters/esa-chemo-dose-adjust-v1635.js';
import mesnaIfosfamideScheduleV1635 from './adapters/mesna-ifosfamide-schedule-v1635.js';
import glucarpidaseDoseV1635 from './adapters/glucarpidase-dose-v1635.js';
import itMethotrexateAgeDoseV1635 from './adapters/it-methotrexate-age-dose-v1635.js';
import hdmtxLeucovorinRescueV1635 from './adapters/hdmtx-leucovorin-rescue-v1635.js';
import gcsfTimingCheckV1635 from './adapters/gcsf-timing-check-v1635.js';
import rasburicaseDoseV1635 from './adapters/rasburicase-dose-v1635.js';
import dexrazoxaneRatioDoseV1635 from './adapters/dexrazoxane-ratio-dose-v1635.js';
import capecitabineTabletDoseV1635 from './adapters/capecitabine-tablet-dose-v1635.js';
import generatorBreakthroughCheckV1635 from './adapters/generator-breakthrough-check-v1635.js';
import radiationDistanceShieldingV1635 from './adapters/radiation-distance-shielding-v1635.js';
import patientReleaseRg839V1635 from './adapters/patient-release-rg839-v1635.js';
import nucMedBreastfeedingInterruptionV1635 from './adapters/nuc-med-breastfeeding-interruption-v1635.js';
import pediatricAdministeredActivityV1635 from './adapters/pediatric-administered-activity-v1635.js';
import radioactiveDecayV1635 from './adapters/radioactive-decay-v1635.js';
import radiopharmDispenseVolumeV1635 from './adapters/radiopharm-dispense-volume-v1635.js';
import radPackageReceiptCheckV1635 from './adapters/rad-package-receipt-check-v1635.js';
import idsAccountabilityReconcileV1635 from './adapters/ids-accountability-reconcile-v1635.js';
import nrcMedicalEventScreenV1635 from './adapters/nrc-medical-event-screen-v1635.js';
import radPackageLabelCategoryV1635 from './adapters/rad-package-label-category-v1635.js';
import occupationalDoseLimitCheckV1635 from './adapters/occupational-dose-limit-check-v1635.js';
import sealedSourceLeakTestV1635 from './adapters/sealed-source-leak-test-v1635.js';
import indSafetyReportClockV1635 from './adapters/ind-safety-report-clock-v1635.js';
import emergencyIndClockV1635 from './adapters/emergency-ind-clock-v1635.js';
import indAnnualReportDueV1635 from './adapters/ind-annual-report-due-v1635.js';
import trialRecordRetentionV1635 from './adapters/trial-record-retention-v1635.js';
import atHarm10V1634 from './adapters/at-harm10-v1634.js';
import adeCostAvoidanceV1634 from './adapters/ade-cost-avoidance-v1634.js';
import anticholinergicListScoreV1634 from './adapters/anticholinergic-list-score-v1634.js';
import stoppStartV3V1634 from './adapters/stopp-start-v3-v1634.js';
import twoByTwoEffectV1634 from './adapters/two-by-two-effect-v1634.js';
import stoppfallCheckV1634 from './adapters/stoppfall-check-v1634.js';
import pedsHeparinNomogramV1634 from './adapters/peds-heparin-nomogram-v1634.js';
import warfarinInrOutOfRangeV1634 from './adapters/warfarin-inr-out-of-range-v1634.js';
import ninjaNephrotoxinExposureV1634 from './adapters/ninja-nephrotoxin-exposure-v1634.js';
import riosordV1634 from './adapters/riosord-v1634.js';
import relativeInfantDoseV1634 from './adapters/relative-infant-dose-v1634.js';
import badriAdrRiskV1634 from './adapters/badri-adr-risk-v1634.js';
import liverpoolAdrCausalityV1634 from './adapters/liverpool-adr-causality-v1634.js';
import whoUmcCausalityV1634 from './adapters/who-umc-causality-v1634.js';
import gerontonetAdrRiskV1634 from './adapters/gerontonet-adr-risk-v1634.js';
import hartwigAdrSeverityV1634 from './adapters/hartwig-adr-severity-v1634.js';
import schumockThorntonPreventabilityV1634 from './adapters/schumock-thornton-preventability-v1634.js';
import dipsInteractionV1634 from './adapters/dips-interaction-v1634.js';
import maiScoreV1634 from './adapters/mai-score-v1634.js';
import sedativeLoadV1634 from './adapters/sedative-load-v1634.js';
import pedsWarfarinNomogramV1634 from './adapters/peds-warfarin-nomogram-v1634.js';
import budgetImpactPmpmV1634 from './adapters/budget-impact-pmpm-v1634.js';
import medrecDiscrepancyRateV1634 from './adapters/medrec-discrepancy-rate-v1634.js';
import inrVariabilityV1634 from './adapters/inr-variability-v1634.js';
import nccMerpIndexV1634 from './adapters/ncc-merp-index-v1634.js';
import fdaAdverseEventReportClockV1634 from './adapters/fda-adverse-event-report-clock-v1634.js';
import orRrToNntV1634 from './adapters/or-rr-to-nnt-v1634.js';
import disproportionality2x2V1634 from './adapters/disproportionality-2x2-v1634.js';
import icerDominanceV1634 from './adapters/icer-dominance-v1634.js';
import statinLdlReductionV1633 from './adapters/statin-ldl-reduction-v1633.js';
import levodopaEquivalentDoseV1633 from './adapters/levodopa-equivalent-dose-v1633.js';
import hfGdmtTargetPercentV1633 from './adapters/hf-gdmt-target-percent-v1633.js';
import laiAntipsychoticStartV1633 from './adapters/lai-antipsychotic-start-v1633.js';
import vitaminIuConverterV1633 from './adapters/vitamin-iu-converter-v1633.js';
import ppiOmeprazoleEquivalentV1633 from './adapters/ppi-omeprazole-equivalent-v1633.js';
import antidepressantFluoxetineEquivalentV1633 from './adapters/antidepressant-fluoxetine-equivalent-v1633.js';
import levothyroxineStartDoseV1633 from './adapters/levothyroxine-start-dose-v1633.js';
import aedFormulationSwitchV1633 from './adapters/aed-formulation-switch-v1633.js';
import transplantFormulationSwitchV1633 from './adapters/transplant-formulation-switch-v1633.js';
import labelFormulationSwitchV1633 from './adapters/label-formulation-switch-v1633.js';
import lamotrigineTitrationCalendarV1633 from './adapters/lamotrigine-titration-calendar-v1633.js';
import labelTitrationCalendarV1633 from './adapters/label-titration-calendar-v1633.js';
import esaConversionV1633 from './adapters/esa-conversion-v1633.js';
import ivIronCourseV1633 from './adapters/iv-iron-course-v1633.js';
import taperCalendarV1633 from './adapters/taper-calendar-v1633.js';
import buprenorphineOudProductSwitchV1633 from './adapters/buprenorphine-oud-product-switch-v1633.js';
import basalInsulinSwitchV1633 from './adapters/basal-insulin-switch-v1633.js';
import fentanylPatchInitialDoseV1633 from './adapters/fentanyl-patch-initial-dose-v1633.js';
import methadoneLabelConversionV1633 from './adapters/methadone-label-conversion-v1633.js';
import erOpioidLabelStartV1633 from './adapters/er-opioid-label-start-v1633.js';
import anticoagSwitchClockV1633 from './adapters/anticoag-switch-clock-v1633.js';
import doacPeriproceduralTimingV1633 from './adapters/doac-periprocedural-timing-v1633.js';
import glp1TitrationCheckV1632 from './adapters/glp1-titration-check-v1632.js';
import ketorolacLimitCheckV1632 from './adapters/ketorolac-limit-check-v1632.js';
import giDrugDoseCheckV1632 from './adapters/gi-drug-dose-check-v1632.js';
import hepaticLabelDoseV1632 from './adapters/hepatic-label-dose-v1632.js';
import mraPotassiumDoseCheckV1632 from './adapters/mra-potassium-dose-check-v1632.js';
import goutDrugRenalDoseV1632 from './adapters/gout-drug-renal-dose-v1632.js';
import bisphosphonateRenalCheckV1632 from './adapters/bisphosphonate-renal-check-v1632.js';
import tranexamicAcidRenalDoseV1632 from './adapters/tranexamic-acid-renal-dose-v1632.js';
import dofetilideDoseAlgorithmV1632 from './adapters/dofetilide-dose-algorithm-v1632.js';
import cardiacRenalDoseCheckV1632 from './adapters/cardiac-renal-dose-check-v1632.js';
import diabetesDrugEgfrCheckV1632 from './adapters/diabetes-drug-egfr-check-v1632.js';
import cnsRenalDoseCheckV1632 from './adapters/cns-renal-dose-check-v1632.js';
import nrtiRenalDoseV1632 from './adapters/nrti-renal-dose-v1632.js';
import gabapentinoidRenalDoseV1632 from './adapters/gabapentinoid-renal-dose-v1632.js';
import antiviralRenalDoseV1632 from './adapters/antiviral-renal-dose-v1632.js';
import lmwhFondaparinuxDoseCheckV1632 from './adapters/lmwh-fondaparinux-dose-check-v1632.js';
import ivAntithromboticRenalCheckV1632 from './adapters/iv-antithrombotic-renal-check-v1632.js';
import doacDoseCheckV1632 from './adapters/doac-dose-check-v1632.js';
import vancInitialDoseV1631 from './adapters/vanc-initial-dose-v1631.js';
import vancHdDoseV1631 from './adapters/vanc-hd-dose-v1631.js';
import vancContinuousInfusionV1631 from './adapters/vanc-continuous-infusion-v1631.js';
import valproateAlbuminNormalizedV1631 from './adapters/valproate-albumin-normalized-v1631.js';
import aminoglycosideLabelRenalV1631 from './adapters/aminoglycoside-label-renal-v1631.js';
import theophyllineLabelDoseV1631 from './adapters/theophylline-label-dose-v1631.js';
import busulfanAucDoseV1631 from './adapters/busulfan-auc-dose-v1631.js';
import arcRiskScoresV1631 from './adapters/arc-risk-scores-v1631.js';
import phenytoinMmDoseV1631 from './adapters/phenytoin-mm-dose-v1631.js';
import digoxinLabelDoseV1631 from './adapters/digoxin-label-dose-v1631.js';
import caffeineCitrateDoseV1631 from './adapters/caffeine-citrate-dose-v1631.js';
import lithiumLevelCheckV1631 from './adapters/lithium-level-check-v1631.js';
import fosphenytoinLoadRateV1631 from './adapters/fosphenytoin-load-rate-v1631.js';
import sawchukZaskeDosingV1631 from './adapters/sawchuk-zaske-dosing-v1631.js';
import kineticEgfrV1631 from './adapters/kinetic-egfr-v1631.js';
import crrtDrugClearanceV1631 from './adapters/crrt-drug-clearance-v1631.js';
import pkSteadyStatePredictV1631 from './adapters/pk-steady-state-predict-v1631.js';
import aucTrapezoidV1631 from './adapters/auc-trapezoid-v1631.js';
import tmicBetaLactamV1631 from './adapters/tmic-beta-lactam-v1631.js';
import ivLabelRateCheckV1630 from './adapters/iv-label-rate-check-v1630.js';
import ivPhosphateOrderCheckV1630 from './adapters/iv-phosphate-order-check-v1630.js';
import pnMicronutrientVolumeV1630 from './adapters/pn-micronutrient-volume-v1630.js';
import premixedPnRateCheckV1630 from './adapters/premixed-pn-rate-check-v1630.js';
import pnAminoAcidOrderV1630 from './adapters/pn-amino-acid-order-v1630.js';
import pnOrderSummaryV1630 from './adapters/pn-order-summary-v1630.js';
import inUseDiscardTimeV1630 from './adapters/in-use-discard-time-v1630.js';
import lipidEmulsionDoseCheckV1630 from './adapters/lipid-emulsion-dose-check-v1630.js';
import pnCalciumPhosphateCheckV1630 from './adapters/pn-calcium-phosphate-check-v1630.js';
import pnAluminumLoadV1630 from './adapters/pn-aluminum-load-v1630.js';
import meanKineticTemperatureV1630 from './adapters/mean-kinetic-temperature-v1630.js';
import storageExcursionSummaryV1630 from './adapters/storage-excursion-summary-v1630.js';
import reconstitutionConcentrationV1630 from './adapters/reconstitution-concentration-v1630.js';
import admixtureConcentrationV1630 from './adapters/admixture-concentration-v1630.js';
import cleanroomClassCheckV1630 from './adapters/cleanroom-class-check-v1630.js';
import roomAirChangesV1630 from './adapters/room-air-changes-v1630.js';
import compoundCopyCheckV1629 from './adapters/compound-copy-check-v1629.js';
import compoundAnticipatoryLimitV1629 from './adapters/compound-anticipatory-limit-v1629.js';
import hlbBlendV1629 from './adapters/hlb-blend-v1629.js';
import isotonicityEValueV1629 from './adapters/isotonicity-e-value-v1629.js';
import isotonicityFreezingPointV1629 from './adapters/isotonicity-freezing-point-v1629.js';
import ethanolProofV1629 from './adapters/ethanol-proof-v1629.js';
import apothecaryHouseholdMeasuresV1629 from './adapters/apothecary-household-measures-v1629.js';
import molecularWeightV1629 from './adapters/molecular-weight-v1629.js';
import saltBaseFactorV1629 from './adapters/salt-base-factor-v1629.js';
import meqMmolMgV1629 from './adapters/meq-mmol-mg-v1629.js';
import suppositoryDisplacementV1629 from './adapters/suppository-displacement-v1629.js';
import capsuleFillV1629 from './adapters/capsule-fill-v1629.js';
import formulaScaleV1629 from './adapters/formula-scale-v1629.js';
import apiPotencyAdjustV1629 from './adapters/api-potency-adjust-v1629.js';
import tabletPowderSourceV1629 from './adapters/tablet-powder-source-v1629.js';
import bufferPhV1629 from './adapters/buffer-ph-v1629.js';
import percentIonizedV1629 from './adapters/percent-ionized-v1629.js';
import dropperCalibrationV1629 from './adapters/dropper-calibration-v1629.js';
import serialDilutionV1629 from './adapters/serial-dilution-v1629.js';
import minWeighableQuantityV1629 from './adapters/min-weighable-quantity-v1629.js';
import aliquotMethodV1629 from './adapters/aliquot-method-v1629.js';
import specificGravityV1629 from './adapters/specific-gravity-v1629.js';
import alligationV1629 from './adapters/alligation-v1629.js';
import dilutionC1v1V1629 from './adapters/dilution-c1v1-v1629.js';
import mgso4ImRegimenV1558 from './adapters/mgso4-im-regimen-v1558.js';
import whoTbFdcDoseV1553 from './adapters/who-tb-fdc-dose-v1553.js';
import pcDosePoleV1562 from './adapters/pc-dose-pole-v1562.js';
import dengueFluidPlanV1563 from './adapters/dengue-fluid-plan-v1563.js';
import medicaidUraV1510 from './adapters/medicaid-ura-v1510.js';
import entity340bV1509 from './adapters/entity-340b-v1509.js';
import adherenceV1513 from './adapters/adherence-v1513.js';
import stepTherapyV1502 from './adapters/step-therapy-v1502.js';
import paCriteriaV1502 from './adapters/pa-criteria-v1502.js';
import magiHouseholdV1507 from './adapters/magi-household-v1507.js';
import ipledgeV1511 from './adapters/ipledge-v1511.js';
import compoundingBudV1511 from './adapters/compounding-bud-v1511.js';
import mspLisV1507 from './adapters/msp-lis-v1507.js';
import hospiceCapV1514 from './adapters/hospice-cap-v1514.js';
import nurseStaffingRatioCheckV1396 from './adapters/nurse-staffing-ratio-check-v1396.js';
import caWpvReportClockV1396 from './adapters/ca-wpv-report-clock-v1396.js';
import mandatoryOvertimeCheckV1396 from './adapters/mandatory-overtime-check-v1396.js';
import staffingCommitteeCheckV1396 from './adapters/staffing-committee-check-v1396.js';
import txWorkplaceViolencePlanAuditV1396 from './adapters/tx-workplace-violence-plan-audit-v1396.js';
import txSafeHarborDecisionAidV1396 from './adapters/tx-safe-harbor-decision-aid-v1396.js';
import nursingHomeStaffingCheckV1396 from './adapters/nursing-home-staffing-check-v1396.js';
import reportableConditionUrgencyV1395 from './adapters/reportable-condition-urgency-v1395.js';
import safeHavenInfantCheckV1394 from './adapters/safe-haven-infant-check-v1394.js';
import ticiV960 from './adapters/tici-v960.js';
import sadPersonsV701 from './adapters/sad-persons-v701.js';
import edinburghClaudicationV702 from './adapters/edinburgh-claudication-v702.js';
import reimersMigrationPercentageV703 from './adapters/reimers-migration-percentage-v703.js';
import catonDeschampsV704 from './adapters/caton-deschamps-v704.js';
import piLlMismatchV705 from './adapters/pi-ll-mismatch-v705.js';
import leedsEnthesitisIndexV706 from './adapters/leeds-enthesitis-index-v706.js';
import amslerKrumeichV707 from './adapters/amsler-krumeich-v707.js';
import meniereAaoHnsV708 from './adapters/meniere-aao-hns-v708.js';
import opioidRiskToolV709 from './adapters/opioid-risk-tool-v709.js';
import g8GeriatricV710 from './adapters/g8-geriatric-v710.js';
import ausdriskV711 from './adapters/ausdrisk-v711.js';
import mnaSfV712 from './adapters/mna-sf-v712.js';
import eossV713 from './adapters/eoss-v713.js';
import prostateHealthIndexV714 from './adapters/prostate-health-index-v714.js';
import beweV715 from './adapters/bewe-v715.js';
import dmftCariesV716 from './adapters/dmft-caries-v716.js';
import pedersonDifficultyV717 from './adapters/pederson-difficulty-v717.js';
import ellisToothFractureV718 from './adapters/ellis-tooth-fracture-v718.js';
import kennedyEdentulousV719 from './adapters/kennedy-edentulous-v719.js';
import angleMalocclusionV720 from './adapters/angle-malocclusion-v720.js';
import plaqueControlRecordV721 from './adapters/plaque-control-record-v721.js';
import loeSilnessGingivalIndexV722 from './adapters/loe-silness-gingival-index-v722.js';
import silnessLoePlaqueIndexV723 from './adapters/silness-loe-plaque-index-v723.js';
import millerGingivalRecessionV724 from './adapters/miller-gingival-recession-v724.js';
import glickmanFurcationV725 from './adapters/glickman-furcation-v725.js';
import isiV726 from './adapters/isi-v726.js';
import foisV727 from './adapters/fois-v727.js';
import hhieSV728 from './adapters/hhie-s-v728.js';
import abcScaleV729 from './adapters/abc-scale-v729.js';
import sdsDependenceV730 from './adapters/sds-dependence-v730.js';
import ibfatV731 from './adapters/ibfat-v731.js';
import fssV732 from './adapters/fss-v732.js';
import chalderFatigueV733 from './adapters/chalder-fatigue-v733.js';
import phq15V734 from './adapters/phq15-v734.js';
import k6V735 from './adapters/k6-v735.js';
import smastV737 from './adapters/smast-v737.js';
import cageAidV738 from './adapters/cage-aid-v738.js';
import mayoOlecranonV739 from './adapters/mayo-olecranon-v739.js';
import walchGlenoidV740 from './adapters/walch-glenoid-v740.js';
import masaokaV650 from './adapters/masaoka-v650.js';

const ADAPTER_MODULES = [
  ['tox-v86', toxV86],
  ['hep-v124', hepV124],
  ['acidbase-v129', acidbaseV129],
  ['cardio-v90', cardioV90],
  ['pulm-v91', pulmV91],
  ['neuro-v118', neuroV118],
  ['endo-v136', endoV136],
  ['periop-v97', periopV97],
  ['oneformula-v167', oneformulaV167],
  ['cardio-v101', cardioV101],
  ['heme-v132', hemeV132],
  ['gi-v126', giV126],
  ['cardio-v102', cardioV102],
  ['cardio-v104', cardioV104],
  ['cvrisk-v103', cvriskV103],
  ['critcare-v112', critcareV112],
  ['fluidresp-v113', fluidrespV113],
  ['hepgi-v93', hepgiV93],
  ['hemonc-v94', hemoncV94],
  ['neuro-v119', neuroV119],
  ['neuro-v120', neuroV120],
  ['neuro-v121', neuroV121],
  ['neuro-v122', neuroV122],
  ['nephro-v127', nephroV127],
  ['renal-v128', renalV128],
  ['uro-v130', uroV130],
  ['uro-v131', uroV131],
  ['hemodynamics-v87', hemodynamicsV87],
  ['nephro-v92', nephroV92],
  ['ebm-v163', ebmV163],
  ['ophtho-v164', ophthoV164],
  ['echo-v158', echoV158],
  ['rheum-v147', rheumV147],
  ['vte-v106', vteV106],
  ['vascular-v105', vascularV105],
  ['nutrition-energy-v152', nutritionEnergyV152],
  ['endo-metab-v161', endoMetabV161],
  ['gaps-v185', gapsV185],
  ['specialtymath-v186', specialtymathV186],
  ['onc-staging-v187', oncStagingV187],
  ['heme-staging-v188', hemeStagingV188],
  ['heme-risk-v189', hemeRiskV189],
  ['hepgi-v190', hepgiV190],
  ['dermuro-v191', dermuroV191],
  ['risk-v192', riskV192],
  ['ltcga-v173', ltcgaV173],
  ['ltcga-v174', ltcgaV174],
  ['ltcga-v175', ltcgaV175],
  ['ltcga-v176', ltcgaV176],
  ['ltcga-v177', ltcgaV177],
  ['ltcga-v178', ltcgaV178],
  ['ltcga-v179', ltcgaV179],
  ['ltcga-v181', ltcgaV181],
  ['ltcga-v182', ltcgaV182],
  ['neuro-v95', neuroV95],
  ['neuro-v117', neuroV117],
  ['psych-v96', psychV96],
  ['psych-v123', psychV123],
  ['pulm-v114', pulmV114],
  ['pulmnod-v115', pulmnodV115],
  ['tox-v110', toxV110],
  ['trauma-v108', traumaV108],
  ['traumaclass-v109', traumaclassV109],
  ['rheum-v148', rheumV148],
  ['rheum-v160', rheumV160],
  ['rheum-periop-v89', rheumPeriopV89],
  ['rheum-ob-v156', rheumObV156],
  ['spine-v146', spineV146],
  ['ortho-v144', orthoV144],
  ['ortho-v145', orthoV145],
  ['surg-v142', surgV142],
  ['urology-v153', urologyV153],
  ['gyn-v139', gynV139],
  ['ob-v138', obV138],
  ['ltcga-v180', ltcgaV180],
  ['metabolic-onc-v88', metabolicOncV88],
  ['enviro-v111', enviroV111],
  ['eddecision-v107', eddecisionV107],
  ['warfarin-v133', warfarinV133],
  ['ems-v149', emsV149],
  ['pk-v166', pkV166],
  ['radiology-v165', radiologyV165],
  ['frailty-v143', frailtyV143],
  ['function-v154', functionV154],
  ['hep-v125', hepV125],
  ['id-v137', idV137],
  ['lymphoma-v135', lymphomaV135],
  ['neuro-disability-v159', neuroDisabilityV159],
  ['onc-v134', oncV134],
  ['suites-v155', suitesV155],
  ['peds-v98', pedsV98],
  ['peds-v140', pedsV140],
  ['peds-growth-v141', pedsGrowthV141],
  ['peds-percentile-v169', pedsPercentileV169],
  ['derm-v151', dermV151],
  ['acs-v193', acsV193],
  ['hemo-v194', hemoV194],
  ['vent-v195', ventV195],
  ['liver-v196', liverV196],
  ['endo-quant-v197', endoQuantV197],
  ['subspecialty-v198', subspecialtyV198],
  ['myeloid-prognosis-v199', myeloidPrognosisV199],
  ['critcare-severity-v200', critcareSeverityV200],
  ['hepatology-gibleed-v201', hepatologyGibleedV201],
  ['cvrisk-engines-v202', cvriskEnginesV202],
  ['periop-frailty-v203', periopFrailtyV203],
  ['nephro-fluids-v204', nephroFluidsV204],
  ['pulm-copd-v205', pulmCopdV205],
  ['tbi-stroke-v206', tbiStrokeV206],
  ['resus-trauma-v207', resusTraumaV207],
  ['nutrition-maternal-v208', nutritionMaternalV208],
  ['cardiology-risk-v209', cardiologyRiskV209],
  ['stroke-prognosis-v210', strokePrognosisV210],
  ['heme-onc-risk-v211', hemeOncRiskV211],
  ['hep-fibrosis-portal-v212', hepFibrosisPortalV212],
  ['acute-injury-v213', acuteInjuryV213],
  ['cardiology-risk-v214', cardiologyRiskV214],
  ['risk-scores-v215', riskScoresV215],
  ['heme-prognostic-v216', hemePrognosticV216],
  ['stroke-risk-v217', strokeRiskV217],
  ['ed-decision-v218', edDecisionV218],
  ['metabolic-hepatic-v219', metabolicHepaticV219],
  ['hepatology-prognosis-v220', hepatologyPrognosisV220],
  ['pulmonary-risk-v221', pulmonaryRiskV221],
  ['rheum-classification-v222', rheumClassificationV222],
  ['dermatology-v223', dermatologyV223],
  ['neurology-v224', neurologyV224],
  ['obgyn-v225', obgynV225],
  ['nephrology-v226', nephrologyV226],
  ['mixed-v227', mixedV227],
  ['mixed-v228', mixedV228],
  ['hematology-v229', hematologyV229],
  ['inflam-v230', inflamV230],
  ['prognostic-v231', prognosticV231],
  ['coagscore-v232', coagscoreV232],
  ['estimators-v233', estimatorsV233],
  ['dermscore-v234', dermscoreV234],
  ['painscore-v235', painscoreV235],
  ['ophtho-v236', ophthoV236],
  ['cardioecho-v237', cardioechoV237],
  ['anthro-v238', anthroV238],
  ['gisurg-v239', gisurgV239],
  ['rehab-v240', rehabV240],
  ['geri-v241', geriV241],
  ['environ-v242', environV242],
  ['entsleep-v243', entsleepV243],
  ['sportsmsk-v244', sportsmskV244],
  ['hemederm-v245', hemedermV245],
  ['ibd-v246', ibdV246],
  ['pedstox-v247', pedstoxV247],
  ['woundid-v248', woundidV248],
  ['renalpulm-v249', renalpulmV249],
  ['obgyn-v250', obgynV250],
  ['cardiometab-v251', cardiometabV251],
  ['orthospine-v252', orthospineV252],
  ['radmeasure-v253', radmeasureV253],
  ['enturopsych-v254', enturopsychV254],
  ['riskscores-v255', riskscoresV255],
  ['rheumcrit-v256', rheumcritV256],
  ['dive-v257', diveV257],
  ['clinical', clinical],
  ['clinical-v4', clinicalV4],
  ['clinical-v5', clinicalV5],
  ['clinical-v6', clinicalV6],
  ['clinical-v7', clinicalV7],
  ['clinical-v8', clinicalV8],
  ['scoring-v4', scoringV4],
  ['scoring-v6', scoringV6],
  ['medication-v4', medicationV4],
  ['medication-v5', medicationV5],
  ['field', field],
  ['idcrit-v99', idcritV99],
  ['scoring-v5', scoringV5],
  ['renal-v277', renalV277],
  ['fibrosis-v275', fibrosisV275],
  ['nutrition-v276', nutritionV276],
  ['proteins-v274', proteinsV274],
  ['metabolic-v273', metabolicV273],
  ['anthro-v272', anthroV272],
  ['lipids-v271', lipidsV271],
  ['adiposity-v270', adiposityV270],
  ['metabolic-v269', metabolicV269],
  ['inflam-v267', inflamV267],
  ['inflam-v268', inflamV268],
  ['peds-sepsis-v278', pedsSepsisV278],
  ['rcc-prognosis-v279', rccPrognosisV279],
  ['rheum-fn-v280', rheumFnV280],
  ['hcc-surveillance-v281', hccSurveillanceV281],
  ['transfusion-v292', transfusionV292],
  ['fast-dementia-v294', fastDementiaV294],
  ['gds-v295', gdsV295],
  ['benzo-equiv-v296', benzoEquivV296],
  ['nerve-injury-v297', nerveInjuryV297],
  ['concussion-rts-v298', concussionRtsV298],
  ['cosyntropin-v299', cosyntropinV299],
  ['av-fistula-v300', avFistulaV300],
  ['dr-severity-v301', drSeverityV301],
  ['isis-v302', isisV302],
  ['anaphylaxis-v303', anaphylaxisV303],
  ['dst-v304', dstV304],
  ['crs-v305', crsV305],
  ['icans-v306', icansV306],
  ['dme-v307', dmeV307],
  ['concussion-rtl-v308', concussionRtlV308],
  ['gvhd-v309', gvhdV309],
  ['cholangitis-v310', cholangitisV310],
  ['cholecystitis-v311', cholecystitisV311],
  ['cholangitis-dx-v312', cholangitisDxV312],
  ['cholecystitis-dx-v313', cholecystitisDxV313],
  ['deauville-v314', deauvilleV314],
  ['jones-v315', jonesV315],
  ['gold-abe-v316', goldAbeV316],
  ['cdi-severity-v317', cdiSeverityV317],
  ['la-esophagitis-v318', laEsophagitisV318],
  ['ccs-angina-v319', ccsAnginaV319],
  ['clavien-dindo-v320', clavienDindoV320],
  ['hinchey-v321', hincheyV321],
  ['bi-rads-v322', biRadsV322],
  ['siewert-v323', siewertV323],
  ['wexner-v324', wexnerV324],
  ['lung-rads-v325', lungRadsV325],
  ['o-rads-v326', oRadsV326],
  ['li-rads-v327', liRadsV327],
  ['montreal-ibd-v328', montrealIbdV328],
  ['paris-classification-v329', parisClassificationV329],
  ['nottingham-npi-v330', nottinghamNpiV330],
  ['fitzpatrick-v331', fitzpatrickV331],
  ['haggitt-v332', haggittV332],
  ['kikuchi-v333', kikuchiV333],
  ['kudo-v334', kudoV334],
  ['nice-v335', niceV335],
  ['jnet-v336', jnetV336],
  ['outerbridge-v337', outerbridgeV337],
  ['icrs-v338', icrsV338],
  ['cormack-lehane-v339', cormackLehaneV339],
  ['clark-level-v340', clarkLevelV340],
  ['mason-radial-head-v341', masonRadialHeadV341],
  ['hawkins-talar-v342', hawkinsTalarV342],
  ['sanders-calcaneal-v343', sandersCalcanealV343],
  ['ficat-arlet-v344', ficatArletV344],
  ['lichtman-kienbock-v345', lichtmanKienbockV345],
  ['catterall-perthes-v346', catterallPerthesV346],
  ['herring-pillar-v347', herringPillarV347],
  ['strasberg-bdi-v348', strasbergBdiV348],
  ['fazekas-v349', fazekasV349],
  ['tscherne-closed-v350', tscherneClosedV350],
  ['goligher-hemorrhoids-v351', goligherHemorrhoidsV351],
  ['lansky-v352', lanskyV352],
  ['crowe-ddh-v353', croweDdhV353],
  ['tonnis-hip-oa-v354', tonnisHipOaV354],
  ['lachman-acl-v355', lachmanAclV355],
  ['ceap-venous-v356', ceapVenousV356],
  ['nyha-class-v357', nyhaClassV357],
  ['ramsay-sedation-v358', ramsaySedationV358],
  ['pressure-injury-stage-v359', pressureInjuryStageV359],
  ['kwb-retinopathy-v360', kwbRetinopathyV360],
  ['tanner-staging-v361', tannerStagingV361],
  ['forrester-hemodynamic-v362', forresterHemodynamicV362],
  ['shaffer-angle-v363', shafferAngleV363],
  ['cas-ted-v364', casTedV364],
  ['prague-barrett-v365', pragueBarrettV365],
  ['neck-zone-v366', neckZoneV366],
  ['pas-swallow-v367', pasSwallowV367],
  ['ross-hf-peds-v368', rossHfPedsV368],
  ['nohria-stevenson-v369', nohriaStevensonV369],
  ['hartofilakidis-ddh-v370', hartofilakidisDdhV370],
  ['c-rads-v371', cRadsV371],
  ['cad-rads-v372', cadRadsV372],
  ['ni-rads-v373', niRadsV373],
  ['pauwels-femoral-neck-v374', pauwelsFemoralNeckV374],
  ['pipkin-femoral-head-v375', pipkinFemoralHeadV375],
  ['denis-sacral-v376', denisSacralV376],
  ['gartland-supracondylar-v377', gartlandSupracondylarV377],
  ['delbet-femoral-neck-v378', delbetFemoralNeckV378],
  ['tile-pelvic-v379', tilePelvicV379],
  ['young-burgess-v380', youngBurgessV380],
  ['winquist-hansen-v381', winquistHansenV381],
  ['eichenholtz-charcot-v382', eichenholtzCharcotV382],
  ['risser-sign-v383', risserSignV383],
  ['spetzler-ponce-v384', spetzlerPonceV384],
  ['schwab-england-v385', schwabEnglandV385],
  ['pirani-clubfoot-v386', piraniClubfootV386],
  ['dimeglio-clubfoot-v387', dimeglioClubfootV387],
  ['brodsky-tonsil-v388', brodskyTonsilV388],
  ['koos-schwannoma-v389', koosSchwannomaV389],
  ['knosp-adenoma-v390', knospAdenomaV390],
  ['hardy-adenoma-v391', hardyAdenomaV391],
  ['lauren-gastric-v393', laurenGastricV393],
  ['borrmann-gastric-v394', borrmannGastricV394],
  ['parks-fistula-v395', parksFistulaV395],
  ['sievers-bav-v396', sieversBavV396],
  ['el-khoury-ar-v397', elKhouryArV397],
  ['carpentier-mr-v398', carpentierMrV398],
  ['bismuth-corlette-v399', bismuthCorletteV399],
  ['nyhus-hernia-v400', nyhusHerniaV400],
  ['zargar-caustic-v401', zargarCausticV401],
  ['lauge-hansen-v402', laugeHansenV402],
  ['berndt-harty-v403', berndtHartyV403],
  ['regan-morrey-v404', reganMorreyV404],
  ['savary-miller-v405', savaryMillerV405],
  ['le-fort-v406', leFortV406],
  ['steinberg-avn-v407', steinbergAvnV407],
  ['meyers-mckeever-v408', meyersMckeeverV408],
  ['ideberg-glenoid-v409', idebergGlenoidV409],
  ['anderson-dalonzo-v410', andersonDalonzoV410],
  ['levine-edwards-v411', levineEdwardsV411],
  ['lisfranc-myerson-v412', lisfrancMyersonV412],
  ['seinsheimer-subtroch-v413', seinsheimerSubtrochV413],
  ['mayfield-perilunate-v414', mayfieldPerilunateV414],
  ['geissler-carpal-v415', geisslerCarpalV415],
  ['russe-scaphoid-v416', russeScaphoidV416],
  ['wassel-thumb-v417', wasselThumbV417],
  ['milch-condyle-v418', milchCondyleV418],
  ['cotton-myer-v419', cottonMyerV419],
  ['friedman-tongue-v420', friedmanTongueV420],
  ['sun-ac-cell-v421', sunAcCellV421],
  ['sun-ac-flare-v422', sunAcFlareV422],
  ['marsh-oberhuber-v423', marshOberhuberV423],
  ['bethesda-thyroid-v424', bethesdaThyroidV424],
  ['vur-grade-v425', vurGradeV425],
  ['gell-coombs-v426', gellCoombsV426],
  ['vaughan-williams-v427', vaughanWilliamsV427],
  ['mrc-power-v428', mrcPowerV428],
  ['sarnat-hie-v429', sarnatHieV429],
  ['papile-ivh-v430', papileIvhV430],
  ['bell-nec-v431', bellNecV431],
  ['baden-walker-v432', badenWalkerV432],
  ['modic-changes-v433', modicChangesV433],
  ['pfirrmann-disc-v434', pfirrmannDiscV434],
  ['van-herick-v435', vanHerickV435],
  ['biffl-bcvi-v436', bifflBcviV436],
  ['goutallier-v437', goutallierV437],
  ['eaton-littler-v438', eatonLittlerV438],
  ['hamada-v439', hamadaV439],
  ['barrow-ccf-v440', barrowCcfV440],
  ['borden-davf-v441', bordenDavfV441],
  ['zabramski-v442', zabramskiV442],
  ['kadish-v443', kadishV443],
  ['mccormick-v444', mccormickV444],
  ['atlanta-pancreatitis-v445', atlantaPancreatitisV445],
  ['rop-stage-v446', ropStageV446],
  ['anderson-montesano-v447', andersonMontesanoV447],
  ['traynelis-v448', traynelisV448],
  ['fielding-hawkins-v449', fieldingHawkinsV449],
  ['reid-bronchiectasis-v450', reidBronchiectasisV450],
  ['sade-retraction-v451', sadeRetractionV451],
  ['brooker-v452', brookerV452],
  ['bado-v454', badoV454],
  ['nunley-vertullo-v455', nunleyVertulloV455],
  ['leddy-packer-v456', leddyPackerV456],
  ['stulberg-v457', stulbergV457],
  ['boyd-griffin-v458', boydGriffinV458],
  ['thompson-epstein-v459', thompsonEpsteinV459],
  ['enneking-v460', ennekingV460],
  ['debakey-v461', debakeyV461],
  ['gmfcs-v462', gmfcsV462],
  ['waldenstrom-perthes-v463', waldenstromPerthesV463],
  ['crawford-taaa-v464', crawfordTaaaV464],
  ['stamey-incontinence-v465', stameyIncontinenceV465],
  ['letournel-acetabulum-v466', letournelAcetabulumV466],
  ['bromage-scale-v467', bromageScaleV467],
  ['brouet-cryoglobulinemia-v468', brouetCryoglobulinemiaV468],
  ['steinbrocker-ra-v469', steinbrockerRaV469],
  ['larsen-ra-v470', larsenRaV470],
  ['gass-macular-hole-v471', gassMacularHoleV471],
  ['yerdel-pvt-v472', yerdelPvtV472],
  ['todani-choledochal-v473', todaniCholedochalV473],
  ['rastelli-avsd-v474', rastelliAvsdV474],
  ['glogau-photoaging-v475', glogauPhotoagingV475],
  ['nash-moe-rotation-v476', nashMoeRotationV476],
  ['sfu-hydronephrosis-v477', sfuHydronephrosisV477],
  ['spaulding-classification-v478', spauldingClassificationV478],
  ['spitz-atresia-v479', spitzAtresiaV479],
  ['ahlback-knee-oa-v480', ahlbackKneeOaV480],
  ['wiltse-spondylolisthesis-v481', wiltseSpondylolisthesisV481],
  ['russell-taylor-subtroch-v482', russellTaylorSubtrochV482],
  ['vancouver-periprosthetic-v483', vancouverPeriprostheticV483],
  ['barrack-cement-v484', barrackCementV484],
  ['dejour-trochlea-v485', dejourTrochleaV485],
  ['samilson-prieto-v486', samilsonPrietoV486],
  ['rockwood-ac-v487', rockwoodAcV487],
  ['bigliani-acromion-v488', biglianiAcromionV488],
  ['fernandez-radius-v489', fernandezRadiusV489],
  ['ruedi-allgower-pilon-v490', ruediAllgowerPilonV490],
  ['severin-ddh-v491', severinDdhV491],
  ['hattrup-johnson-v492', hattrupJohnsonV492],
  ['lown-ectopy-v493', lownEctopyV493],
  ['intermacs-profile-v494', intermacsProfileV494],
  ['ranawat-myelopathy-v495', ranawatMyelopathyV495],
  ['lodwick-grade-v496', lodwickGradeV496],
  ['schobinger-avm-v497', schobingerAvmV497],
  ['narakas-obpp-v498', narakasObppV498],
  ['dorr-femur-v499', dorrFemurV499],
  ['tegner-activity-v500', tegnerActivityV500],
  ['ludwig-hairloss-v501', ludwigHairlossV501],
  ['norwood-hairloss-v502', norwoodHairlossV502],
  ['simpson-meningioma-v503', simpsonMeningiomaV503],
  ['metavir-fibrosis-v504', metavirFibrosisV504],
  ['metavir-activity-v505', metavirActivityV505],
  ['jerger-tympanogram-v506', jergerTympanogramV506],
  ['vhi10-v508', vhi10V508],
  ['sunnybrook-facial-v509', sunnybrookFacialV509],
  ['banff-tcmr-v510', banffTcmrV510],
  ['crafft-v511', crafftV511],
  ['vaizey-v512', vaizeyV512],
  ['asrs-v513', asrsV513],
  ['ymrs-v514', ymrsV514],
  ['simpson-angus-v515', simpsonAngusV515],
  ['asthma-control-test-v516', asthmaControlTestV516],
  ['pipp-v517', pippV517],
  ['childhood-act-v518', childhoodActV518],
  ['eckardt-v519', eckardtV519],
  ['spigelman-v520', spigelmanV520],
  ['pc-ptsd5-v521', pcPtsd5V521],
  ['pcdai-v522', pcdaiV522],
  ['scadding-v523', scaddingV523],
  ['capd-v525', capdV525],
  ['gray-weale-v524', grayWealeV524],
  ['nsofa-v526', nsofaV526],
  ['wayne-index-v527', wayneIndexV527],
  ['mest-c-v528', mestCV528],
  ['thwaites-v529', thwaitesV529],
  ['vesikari-v530', vesikariV530],
  ['ehit-v531', ehitV531],
  ['columbia-fsgs-v532', columbiaFsgsV532],
  ['renal-angina-v533', renalAnginaV533],
  ['ridley-jopling-v534', ridleyJoplingV534],
  ['capthus-v535', capthusV535],
  ['hardman-v536', hardmanV536],
  ['alsfrs-r-v537', alsfrsRV537],
  ['neos-v538', neosV538],
  ['isl-lymphedema-v539', islLymphedemaV539],
  ['ishlt-rejection-v540', ishltRejectionV540],
  ['rachs1-v541', rachs1V541],
  ['twstrs-severity-v542', twstrsSeverityV542],
  ['save-score-v543', saveScoreV543],
  ['nems-v544', nemsV544],
  ['palm-coein-v545', palmCoeinV545],
  ['rasrm-stage-v546', rasrmStageV546],
  ['brue-v547', brueV547],
  ['ppm-eoai-v548', ppmEoaiV548],
  ['poseidon-v549', poseidonV549],
  ['glass-stage-v550', glassStageV550],
  ['irecist-v551', irecistV551],
  ['snot22-v552', snot22V552],
  ['puqe24-v553', puqe24V553],
  ['gags-v554', gagsV554],
  ['thi-v555', thiV555],
  ['vasi-v556', vasiV556],
  ['mswat-v557', mswatV557],
  ['osdi-v558', osdiV558],
  ['erez-dic-v559', erezDicV559],
  ['anaqeeb-aeeg-v560', anaqeebAeegV560],
  ['spadi-v561', spadiV561],
  ['scp-pushing-v562', scpPushingV562],
  ['mayo-adpkd-v563', mayoAdpkdV563],
  ['propkd-v564', propkdV564],
  ['lupus-nephritis-indices-v565', lupusNephritisIndicesV565],
  ['nih-cpsi-v566', nihCpsiV566],
  ['igcccg-v567', igcccgV567],
  ['thakar-aki-v568', thakarAkiV568],
  ['gapp-v569', gappV569],
  ['global-ards-v570', globalArdsV570],
  ['e-faced-v571', eFacedV571],
  ['heaven-criteria-v572', heavenCriteriaV572],
  ['mapi-asthma-v573', mapiAsthmaV573],
  ['compera-2-v574', compera2V574],
  ['peradeniya-op-v575', peradeniyaOpV575],
  ['ablett-tetanus-v576', ablettTetanusV576],
  ['magic-gvhd-v577', magicGvhdV577],
  ['nancy-index-v578', nancyIndexV578],
  ['robarts-index-v579', robartsIndexV579],
  ['ehra-af-v580', ehraAfV580],
  ['shanghai-brugada-v581', shanghaiBrugadaV581],
  ['hlh-2004-v582', hlh2004V582],
  ['nac-attr-stage-v583', nacAttrStageV583],
  ['ebmt-score-v584', ebmtScoreV584],
  ['rucam-v585', rucamV585],
  ['up-to-seven-v586', upToSevenV586],
  ['qpitt-v587', qpittV587],
  ['bologna-por-v588', bolognaPorV588],
  ['sternbach-v589', sternbachV589],
  ['ffs-1996-v590', ffs1996V590],
  ['heffner-v591', heffnerV591],
  ['amsterdam-ii-v592', amsterdamIiV592],
  ['bethesda-v593', bethesdaV593],
  ['arc-hbr-v594', arcHbrV594],
  ['acef-v595', acefV595],
  ['lepine-v596', lepineV596],
  ['panc3-v597', panc3V597],
  ['jta-thyroid-storm-v598', jtaThyroidStormV598],
  ['myxedema-coma-v599', myxedemaComaV599],
  ['fisher-grade-v600', fisherGradeV600],
  ['pollock-flickinger-v601', pollockFlickingerV601],
  ['vras-v602', vrasV602],
  ['bauer-score-v603', bauerScoreV603],
  ['bilsky-escc-v604', bilskyEsccV604],
  ['harrington-acetabular-v605', harringtonAcetabularV605],
  ['katagiri-v606', katagiriV606],
  ['sartorius-hs-v607', sartoriusHsV607],
  ['zulewski-v608', zulewskiV608],
  ['hijdra-v609', hijdraV609],
  ['edinburgh-caa-v610', edinburghCaaV610],
  ['fried-frailty-v611', friedFrailtyV611],
  ['ut-diabetic-foot-v612', utDiabeticFootV612],
  ['pedis-v613', pedisV613],
  ['ocular-trauma-score-v614', ocularTraumaScoreV614],
  ['areds-v615', aredsV615],
  ['frisen-v616', frisenV616],
  ['who-mucositis-v617', whoMucositisV617],
  ['erefs-v618', erefsV618],
  ['tb-testing', tbTesting],
  ['lab-interpret', labInterpret],
  ['decision-rules-v258', decisionRulesV258],
  ['pneumonia-risk-v260', pneumoniaRiskV260],
  ['acute-abdomen-v261', acuteAbdomenV261],
  ['pediatric-acute-v262', pediatricAcuteV262],
  ['respiratory-maternal-v263', respiratoryMaternalV263],
  ['massive-transfusion-v265', massiveTransfusionV265],
  ['rcc-prognosis-v266', rccPrognosisV266],
  ['billing-v83', billingV83],
  ['billing-v78', billingV78],
  ['billing-v79', billingV79],
  ['billing-v80', billingV80],
  ['billing-v81', billingV81],
  ['billing-v82', billingV82],
  ['coding-v5', codingV5],
  ['ops-v63', opsV63],
  ['regulatory', regulatory],
  ['unit-convert', unitConvert],
  ['dose-schedule', doseSchedule],
  ['insulin-drip', insulinDrip],
  ['preg-dating', pregDating],
  ['takayasu-v638', takayasuV638],
  ['gpa-v639', gpaV639],
  ['mpa-v640', mpaV640],
  ['egpa-v641', egpaV641],
  ['yamaguchi-v642', yamaguchiV642],
  ['oswestry-v643', oswestryV643],
  ['slums-v644', slumsV644],
  ['cheops-v645', cheopsV645],
  ['mccormack-v646', mccormackV646],
  ['schenck-v647', schenckV647],
  ['weiss-v648', weissV648],
  ['nottingham-grade-v649', nottinghamGradeV649],
  ['masaoka-v650', masaokaV650],
  ['fnclcc-grade-v651', fnclccGradeV651],
  ['van-nuys-vnpi-v652', vanNuysVnpiV652],
  ['who-isup-renal-grade-v653', whoIsupRenalGradeV653],
  ['peritoneal-cancer-index-v654', peritonealCancerIndexV654],
  ['completeness-cytoreduction-v655', completenessCytoreductionV655],
  ['isgps-popf-v656', isgpsPopfV656],
  ['isgls-phlf-v657', isglsPhlfV657],
  ['isgls-bile-leak-v658', isglsBileLeakV658],
  ['isgps-dge-v659', isgpsDgeV659],
  ['pass-pheo-v660', passPheoV660],
  ['push-tool-v662', pushToolV662],
  ['lichtiger-index-v663', lichtigerIndexV663],
  ['diastolic-function-ase-v664', diastolicFunctionAseV664],
  ['cleveland-constipation-v665', clevelandConstipationV665],
  ['vhwg-hernia-v666', vhwgHerniaV666],
  ['fgsi-v667', fgsiV667],
  ['cac-agatston-v668', cacAgatstonV668],
  ['walter-index-v669', walterIndexV669],
  ['ottawa-bowel-prep-v670', ottawaBowelPrepV670],
  ['acr-eular-boolean-v671', acrEularBooleanV671],
  ['mda-psoriatic-v672', mdaPsoriaticV672],
  ['heckerling-pneumonia-v673', heckerlingPneumoniaV673],
  ['osi-onychomycosis-v674', osiOnychomycosisV674],
  ['asrm-mania-v675', asrmManiaV675],
  ['lund-kennedy-v676', lundKennedyV676],
  ['mcmahon-rhabdo-v677', mcmahonRhabdoV677],
  ['meld3-v678', meld3V678],
  ['gerdq-v679', gerdqV679],
  ['kobayashi-kawasaki-v680', kobayashiKawasakiV680],
  ['sano-kawasaki-v681', sanoKawasakiV681],
  ['wang-bronchiolitis-v682', wangBronchiolitisV682],
  ['effective-osmolality-v683', effectiveOsmolalityV683],
  ['fractional-excretion-potassium-v684', fractionalExcretionPotassiumV684],
  ['free-androgen-index-v685', freeAndrogenIndexV685],
  ['ucsf-hcc-v686', ucsfHccV686],
  ['elemental-iron-ingested-v687', elementalIronIngestedV687],
  ['downton-fall-risk-v688', downtonFallRiskV688],
  ['elderly-mobility-scale-v689', elderlyMobilityScaleV689],
  ['edmonton-frail-scale-v690', edmontonFrailScaleV690],
  ['posas-observer-scar-v691', posasObserverScarV691],
  ['conley-fall-risk-v692', conleyFallRiskV692],
  ['interchest-v693', interchestV693],
  ['cobb-angle-v694', cobbAngleV694],
  ['manning-ibs-v695', manningIbsV695],
  ['framingham-hf-criteria-v696', framinghamHfCriteriaV696],
  ['qcsi-v698', qcsiV698],
  ['fab-v699', fabV699],
  ['malt-ipi-v700', maltIpiV700],
  ['cts6-v773', cts6V773],
  ['bctq-v774', bctqV774],
  ['pfdi20-v775', pfdi20V775],
  ['pfiq7-v776', pfiq7V776],
  ['awol-v777', awolV777],
  ['sixcit-v778', sixcitV778],
  ['schofield-v779', schofieldV779],
  ['cbi-v780', cbiV780],
  ['startback-v781', startbackV781],
  ['fabq-v782', fabqV782],
  ['posas-patient-scar-v783', posasPatientScarV783],
  ['griffith-vt-v784', griffithVtV784],
  ['olbi-v785', olbiV785],
  ['arvc-tfc-v786', arvcTfcV786],
  ['atrial-enlargement-v787', atrialEnlargementV787],
  ['intertak-v788', intertakV788],
  ['pericarditis-v789', pericarditisV789],
  ['lake-louise-cmr-v790', lakeLouiseCmrV790],
  ['cardiac-sarcoidosis-v791', cardiacSarcoidosisV791],
  ['rudas-v792', rudasV792],
  ['simple-shoulder-test-v793', simpleShoulderTestV793],
  ['furst-ratio-v794', furstRatioV794],
  ['mis-c-v795', misCV795],
  ['eu-tirads-v796', euTiradsV796],
  ['nen-who-grade-v797', nenWhoGradeV797],
  ['rta-type-v798', rtaTypeV798],
  ['caine-wernicke-v799', caineWernickeV799],
  ['hughes-gbs-v800', hughesGbsV800],
  ['hpa-glaucoma-v801', hpaGlaucomaV801],
  ['gardner-robertson-v802', gardnerRobertsonV802],
  ['anaphylaxis-criteria-v803', anaphylaxisCriteriaV803],
  ['rome-ecopd-v804', romeEcopdV804],
  ['amts-v805', amtsV805],
  ['pss10-v806', pss10V806],
  ['chicago-achalasia-v807', chicagoAchalasiaV807],
  ['hrs-aki-v808', hrsAkiV808],
  ['forrest-classification-v809', forrestClassificationV809],
  ['mallampati-v810', mallampatiV810],
  ['gold-coast-als-v811', goldCoastAlsV811],
  ['leipzig-wilson-v812', leipzigWilsonV812],
  ['systemic-mastocytosis-v813', systemicMastocytosisV813],
  ['cluster-headache-ichd3-v814', clusterHeadacheIchd3V814],
  ['migraine-ichd3-v815', migraineIchd3V815],
  ['moh-ichd3-v816', mohIchd3V816],
  ['trigeminal-neuralgia-ichd3-v817', trigeminalNeuralgiaIchd3V817],
  ['tension-headache-ichd3-v818', tensionHeadacheIchd3V818],
  ['indomethacin-headache-ichd3-v819', indomethacinHeadacheIchd3V819],
  ['sunct-suna-ichd3-v820', sunctSunaIchd3V820],
  ['ghent-marfan-v821', ghentMarfanV821],
  ['heds-2017-v822', heds2017V822],
  ['nmosd-2015-v823', nmosd2015V823],
  ['autoimmune-encephalitis-v824', autoimmuneEncephalitisV824],
  ['igg4-rd-2020-v825', igg4Rd2020V825],
  ['ph-hemodynamics-2022-v826', phHemodynamics2022V826],
  ['ntm-pulmonary-v827', ntmPulmonaryV827],
  ['cf-diagnosis-v828', cfDiagnosisV828],
  ['ohs-diagnosis-v829', ohsDiagnosisV829],
  ['aat-deficiency-v830', aatDeficiencyV830],
  ['quintero-ttts-v831', quinteroTttsV831],
  ['triple-i-v832', tripleIV832],
  ['figo-pas-v833', figoPasV833],
  ['poi-diagnosis-v834', poiDiagnosisV834],
  ['acromegaly-biochem-v835', acromegalyBiochemV835],
  ['four-ts-hit-v836', fourTsHitV836],
  ['masld-criteria-v837', masldCriteriaV837],
  ['clinical-obesity-v838', clinicalObesityV838],
  ['af-stages-2023-v839', afStages2023V839],
  ['hf-ef-classification-v840', hfEfClassificationV840],
  ['diabetes-diagnosis-v841', diabetesDiagnosisV841],
  ['hf-stages-abcd-v842', hfStagesAbcdV842],
  ['bp-categories-v843', bpCategoriesV843],
  ['aortic-stenosis-stage-v844', aorticStenosisStageV844],
  ['mitral-stenosis-stage-v845', mitralStenosisStageV845],
  ['aortic-regurgitation-stage-v846', aorticRegurgitationStageV846],
  ['mitral-regurgitation-stage-v847', mitralRegurgitationStageV847],
  ['tricuspid-regurgitation-stage-v848', tricuspidRegurgitationStageV848],
  ['secondary-mitral-regurgitation-stage-v849', secondaryMitralRegurgitationStageV849],
  ['rope-score-v850', ropeScoreV850],
  ['rassi-chagas-v851', rassiChagasV851],
  ['sbp-ascitic-fluid-v852', sbpAsciticFluidV852],
  ['constrictive-pericarditis-echo-v853', constrictivePericarditisEchoV853],
  ['gastric-emptying-scintigraphy-v854', gastricEmptyingScintigraphyV854],
  ['narcolepsy-criteria-v855', narcolepsyCriteriaV855],
  ['rls-criteria-v856', rlsCriteriaV856],
  ['aom-criteria-v857', aomCriteriaV857],
  ['who-hearing-grade-v858', whoHearingGradeV858],
  ['priapism-gas-v859', priapismGasV859],
  ['mh-grading-scale-v860', mhGradingScaleV860],
  ['sea-guideline-v861', seaGuidelineV861],
  ['mchat-v862', mchatV862],
  ['lead-v863', leadV863],
  ['methemoglobin-v864', methemoglobinV864],
  ['carboxyhemoglobin-v865', carboxyhemoglobinV865],
  ['broset-v866', brosetV866],
  ['who-severe-malaria-v867', whoSevereMalariaV867],
  ['pertussis-case-def-v868', pertussisCaseDefV868],
  ['eortc-msg-ifd-v869', eortcMsgIfdV869],
  ['nms-criteria-v870', nmsCriteriaV870],
  ['measles-case-def-v872', measlesCaseDefV872],
  ['lyme-two-tier-v873', lymeTwoTierV873],
  ['clabsi-lcbi-v874', clabsiLcbiV874],
  ['cauti-nhsn-v875', cautiNhsnV875],
  ['nhsn-vae-v876', nhsnVaeV876],
  ['ishoo-angioedema-v877', ishooAngioedemaV877],
  ['membranous-risk-v878', membranousRiskV878],
  ['cancer-cachexia-v879', cancerCachexiaV879],
  ['ewgsop2-v880', ewgsop2V880],
  ['vitamin-d-level-v881', vitaminDLevelV881],
  ['polyp-surveillance-v882', polypSurveillanceV882],
  ['ipmn-fukuoka-v883', ipmnFukuokaV883],
  ['eat-sleep-console-v884', eatSleepConsoleV884],
  ['niosh-lifting-v885', nioshLiftingV885],
  ['noise-exposure-v886', noiseExposureV886],
  ['hiv-pep-occupational-v887', hivPepOccupationalV887],
  ['feno-v888', fenoV888],
  ['home-oxygen-v889', homeOxygenV889],
  ['methacholine-v890', methacholineV890],
  ['pef-zones-v891', pefZonesV891],
  ['lvp-albumin-v892', lvpAlbuminV892],
  ['tryptase-v894', tryptaseV894],
  ['gadolinium-nsf-v895', gadoliniumNsfV895],
  ['last-lipid-v896', lastLipidV896],
  ['preop-fasting-v897', preopFastingV897],
  ['pci-surgery-timing-v898', pciSurgeryTimingV898],
  ['periop-bridging-v899', periopBridgingV899],
  ['skin-tear-v900', skinTearV900],
  ['iad-globiad-v901', iadGlobiadV901],
  ['marsi-v902', marsiV902],
  ['cuff-leak-v903', cuffLeakV903],
  ['dka-resolution-v905', dkaResolutionV905],
  ['taco-trali-v906', tacoTraliV906],
  ['vod-sos-v907', vodSosV907],
  ['hys-law-v908', hysLawV908],
  ['udca-response-v909', udcaResponseV909],
  ['kings-college-nonapap-v910', kingsCollegeNonApapV910],
  ['cgvhd-severity-v911', cgvhdSeverityV911],
  ['nichd-fhr-v912', nichdFhrV912],
  ['ipass-handoff-v916', ipassHandoffV916],
  ['who-surgical-checklist-v917', whoSurgicalChecklistV917],
  ['fmea-rpn-v918', fmeaRpnV918],
  ['just-culture-v919', justCultureV919],
  ['reference-change-value-v920', referenceChangeValueV920],
  ['sigma-metric-v921', sigmaMetricV921],
  ['cohens-kappa-v922', cohensKappaV922],
  ['biological-variation-goals-v923', biologicalVariationGoalsV923],
  ['bland-altman-v924', blandAltmanV924],
  ['delta-check-v925', deltaCheckV925],
  ['airway-resistance-v927', airwayResistanceV927],
  ['auto-peep-v928', autoPeepV928],
  ['hepatic-iron-index-v932', hepaticIronIndexV932],
  ['vexus-v958', vexusV958],
  ['sows-v1061', sowsV1061],
  ['sows-subjective-v1062', sowsSubjectiveV1062],
  ['parkland-gallbladder-v1240', parklandGallbladderV1240],
  ['nassar-gallbladder-v1240', nassarGallbladderV1240],
  ['aast-cholecystitis-v1240', aastCholecystitisV1240],
  ['csendes-mirizzi-v1240', csendesMirizziV1240],
  ['ao-spine-tl-v1241', aoSpineTlV1241],
  ['ao-spine-subaxial-v1241', aoSpineSubaxialV1241],
  ['herbert-scaphoid-v1241', herbertScaphoidV1241],
  ['lenke-scoliosis-v1241', lenkeScoliosisV1241],
  ['stanford-dissection-v1242', stanfordDissectionV1242],
  ['ecst-carotid-v1242', ecstCarotidV1242],
  ['endoleak-type-v1242', endoleakTypeV1242],
  ['rutherford-ali-v1242', rutherfordAliV1242],
  ['sarin-gastric-varices-v1243', sarinGastricVaricesV1243],
  ['hill-grade-v1243', hillGradeV1243],
  ['hepatopulmonary-syndrome-v1243', hepatopulmonarySyndromeV1243],
  ['portopulmonary-hypertension-v1243', portopulmonaryHypertensionV1243],
  ['syphilis-serology-sequence-v1400', syphilisSerologySequenceV1400],
  ['congenital-syphilis-scenario-v1400', congenitalSyphilisScenarioV1400],
  ['hbv-serology-v1400', hbvSerologyV1400],
  ['hcv-test-sequence-v1400', hcvTestSequenceV1400],
  ['ca-adult-tb-risk-v1400', caAdultTbRiskV1400],
  ['ltbi-regimen-dosing-v1400', ltbiRegimenDosingV1400],
  ['tx-emergency-detention-clock-v1389', txEmergencyDetentionClockV1389],
  ['tx-protective-custody-hearing-clock-v1389', txProtectiveCustodyHearingClockV1389],
  ['ny-mhl-hold-clock-v1389', nyMhlHoldClockV1389],
  ['nj-civil-commitment-clock-v1389', njCivilCommitmentClockV1389],
  ['ca-5150-hold-timeline-v1389', ca5150HoldTimelineV1389],
  ['ca-ed-psych-detention-1799-v1389', caEdPsychDetention1799V1389],
  ['ca-5585-minor-hold-v1389', ca5585MinorHoldV1389],
  ['pmp-check-required-v1393', pmpCheckRequiredV1393],
  ['acute-opioid-rx-limit-v1393', acuteOpioidRxLimitV1393],
  ['tx-aprn-pa-controlled-delegation-v1393', txAprnPaControlledDelegationV1393],
  ['nurse-license-training-requirements-v1397', nurseLicenseTrainingRequirementsV1397],
  ['ca-np-103-104-tracker-v1397', caNp103104TrackerV1397],
  ['tx-prescriptive-authority-agreement-v1397', txPrescriptiveAuthorityAgreementV1397],
  ['mandated-report-router-v1395', mandatedReportRouterV1395],
  ['ny-hiv-hcv-test-offer-v1395', nyHivHcvTestOfferV1395],
  ['ca-adverse-event-1279-v1395', caAdverseEvent1279V1395],
  ['tx-sa-forensic-exam-window-v1395', txSaForensicExamWindowV1395],
  ['minor-self-consent-v1395', minorSelfConsentV1395],
  ['ny-aot-kendras-law-v1390', nyAotKendrasLawV1390],
  ['ca-grave-disability-sb43-v1390', caGraveDisabilitySb43V1390],
  ['ca-care-court-eligibility-v1390', caCareCourtEligibilityV1390],
  ['tx-emergency-detention-criteria-v1390', txEmergencyDetentionCriteriaV1390],
  ['ny-fhcda-surrogate-v1391', nyFhcdaSurrogateV1391],
  ['ca-surrogate-decisionmaker-v1391', caSurrogateDecisionmakerV1391],
  ['tx-surrogate-consent-hierarchy-v1391', txSurrogateConsentHierarchyV1391],
  ['ny-health-care-proxy-check-v1391', nyHealthCareProxyCheckV1391],
  ['ny-molst-checklist-router-v1391', nyMolstChecklistRouterV1391],
  ['tx-ooh-dnr-validity-v1391', txOohDnrValidityV1391],
  ['tx-in-hospital-dnr-pathway-v1391', txInHospitalDnrPathwayV1391],
  ['ny-maid-timeline-v1392', nyMaidTimelineV1392],
  ['nj-maid-timeline-v1392', njMaidTimelineV1392],
  ['ca-eoloa-timeline-v1392', caEoloaTimelineV1392],
  ['tx-ethics-review-timeline-v1392', txEthicsReviewTimelineV1392],
  ['nj-death-religious-exemption-v1392', njDeathReligiousExemptionV1392],
  ['tx-death-cert-deadline-v1392', txDeathCertDeadlineV1392],
  ['prenatal-infection-screening-schedule-v1394', prenatalInfectionScreeningScheduleV1394],
  ['nys-newborn-screen-planner-v1394', nysNewbornScreenPlannerV1394],
  ['tx-neonatal-level-match-v1394', txNeonatalLevelMatchV1394],
  ['tx-maternal-level-reference-v1394', txMaternalLevelReferenceV1394],
  ['ca-safe-surrender-v1394', caSafeSurrenderV1394],
  ['ca-apot-calculator-v1399', caApotCalculatorV1399],
  ['ca-homeless-discharge-1262-5-v1399', caHomelessDischarge12625V1399],
  ['aqi-pm25-v1398', aqiPm25V1398],
  ['calosha-outdoor-heat-v1398', caloshaOutdoorHeatV1398],
  ['calosha-indoor-heat-v1398', caloshaIndoorHeatV1398],
  ['calosha-wildfire-smoke-v1398', caloshaWildfireSmokeV1398],
  ['ca-valley-fever-test-prompt-v1398', caValleyFeverTestPromptV1398],
  ['npep-2025-v1401', npep2025V1401],
  ['doxy-pep-v1401', doxyPepV1401],
  ['strongyloides-presumptive-v1401', strongyloidesPresumptiveV1401],
  ['adult-ett-depth-v1412', adultEttDepthV1412],
  ['nasal-o2-fio2-v1413', nasalO2Fio2V1413],
  ['blood-4h-window-v1414', blood4hWindowV1414],
  ['hvpg-v1416', hvpgV1416],
  ['snyder-slap-v1417', snyderSlapV1417],
  ['paprosky-acetabular-v1418', paproskyAcetabularV1418],
  ['allen-ferguson-v1419', allenFergusonV1419],
  ['paprosky-femoral-v1420', paproskyFemoralV1420],
  ['johnson-strom-flatfoot-v1421', johnsonStromFlatfootV1421],
  ['lawrence-botte-5th-mt-v1422', lawrenceBotte5thMtV1422],
  ['pires-interprosthetic-v1423', piresInterprostheticV1423],
  ['aospine-sacral-v1424', aospineSacralV1424],
  ['ellman-partial-rc-v1425', ellmanPartialRcV1425],
  ['isakos-meniscal-v1426', isakosMeniscalV1426],
  ['mcpherson-pji-v1427', mcphersonPjiV1427],
  ['neer-distal-clavicle-v1428', neerDistalClavicleV1428],
  ['nerot-sirveaux-v1429', nerotSirveauxV1429],
  ['sdsg-spondylolisthesis-v1430', sdsgSpondylolisthesisV1430],
  ['watson-slac-v1431', watsonSlacV1431],
  ['disability-rating-scale-v1433', disabilityRatingScaleV1433],
  ['c2hest-v1434', c2hestV1434],
  ['rcvs2-v1436', rcvs2V1436],
  ['ukeld-v1438', ukeldV1438],
  ['uterine-activity-v1439', uterineActivityV1439],
  ['strongkids-v1440', strongkidsV1440],
  ['wellens-criteria-v1441', wellensCriteriaV1441],
  ['kyoto-gastritis-v1442', kyotoGastritisV1442],
  ['de-winter-pattern-v1443', deWinterPatternV1443],
  ['kanavel-signs-v1444', kanavelSignsV1444],
  ['ng-tube-length-v1445', ngTubeLengthV1445],
  ['hypoglycemia-level-v1446', hypoglycemiaLevelV1446],
  ['cpak-v1447', cpakV1447],
  ['abc-psi-v1448', abcPsiV1448],
  ['collin-rc-v1449', collinRcV1449],
  ['cognard-davf-v1450', cognardDavfV1450],
  ['raymond-roy-v1451', raymondRoyV1451],
  ['pc-aspects-v1452', pcAspectsV1452],
  ['max-ich-v1453', maxIchV1453],
  ['powers-ratio-v1454', powersRatioV1454],
  ['hakki-valve-area-v1455', hakkiValveAreaV1455],
  ['msu-disc-herniation-v1468', msuDiscHerniationV1468],
  ['blackburne-peel-v1469', blackburnePeelV1469],
  ['lateral-center-edge-angle-v1470', lateralCenterEdgeAngleV1470],
  ['gmi-v1471', gmiV1471],
  ['cgm-time-in-range-v1472', cgmTimeInRangeV1472],
  ['glycemia-risk-index-v1473', glycemiaRiskIndexV1473],
  ['mrecist-v1475', mrecistV1475],
  ['asas-ibp-v1476', asasIbpV1476],
  ['robinson-clavicle-v1479', robinsonClavicleV1479],
  ['periodontitis-stage-grade-v1480', periodontitisStageGradeV1480],
  ['bpe-periodontal-v1481', bpePeriodontalV1481],
  ['cairo-recession-v1482', cairoRecessionV1482],
  ['ohi-s-v1483', ohiSV1483],
  ['dean-fluorosis-cfi-v1484', deanFluorosisCfiV1484],
  ['icdas-caries-v1485', icdasCariesV1485],
  ['pai-periapical-v1486', paiPeriapicalV1486],
  ['jemt-papilla-v1487', jemtPapillaV1487],
  ['nordland-tarnow-papilla-v1488', nordlandTarnowPapillaV1488],
  ['peri-implant-status-v1489', periImplantStatusV1489],
  ['hamp-furcation-v1490', hampFurcationV1490],
  ['pufa-index-v1491', pufaIndexV1491],
  ['bolton-ratio-v1492', boltonRatioV1492],
  ['eichner-index-v1493', eichnerIndexV1493],
  ['kotlow-ankyloglossia-v1494', kotlowAnkyloglossiaV1494],
  ['ohat-oral-health-v1495', ohatOralHealthV1495],
  ['turesky-plaque-v1496', tureskyPlaqueV1496],
  ['veau-cleft-v1497', veauCleftV1497],
  ['essex-lopresti-calcaneal-v1498', essexLoprestiCalcanealV1498],
  ['paed-delirium-v1499', paedDeliriumV1499],
  ['watcha-emergence-v1570', watchaEmergenceV1570],
  ['glenoid-track-v1571', glenoidTrackV1571],
  ['thomazeau-occupation-v1572', thomazeauOccupationV1572],
  ['partd-appeals-v1503', partdAppealsV1503],
  ['ma-appeals-v1503', maAppealsV1503],
  ['erisa-claim-clock-v1503', erisaClaimClockV1503],
  ['aca-external-review-v1503', acaExternalReviewV1503],
  ['medicaid-appeal-clock-v1503', medicaidAppealClockV1503],
  ['qio-discharge-appeal-v1503', qioDischargeAppealV1503],
  ['auth-runout-v1502', authRunoutV1502],
  ['medicare-ffs-pa-required', medicareFfsPaRequired],
  ['auth-units-request-v1502', authUnitsRequestV1502],
  ['quantity-limit-check-v1502', quantityLimitCheckV1502],
  ['medicare-penalties-v1507', medicarePenaltiesV1507],
  ['cobra-clock-v1507', cobraClockV1507],
  ['medicare-enrollment-window-v1507', medicareEnrollmentWindowV1507],
  ['aca-sep-window-v1507', acaSepWindowV1507],
  ['medicaid-work-requirement-v1507', medicaidWorkRequirementV1507],
  ['cs-dispensing-v1511', csDispensingV1511],
  ['days-supply-v1511', daysSupplyV1511],
  ['post-acute-clocks-v1514', postAcuteClocksV1514],
  ['income-screens-v1506', incomeScreensV1506],
  ['marketplace-credit-v1506', marketplaceCreditV1506],
  ['partd-costs-v1506', partdCostsV1506],
  ['copay-card-v1506', copayCardV1506],
  ['mfp-prices-v1506', mfpPricesV1506],
  ['hospital-fap-v1508', hospitalFapV1508],
  ['vial-rounding-v1512', vialRoundingV1512],
  ['rate-escalation-v1512', rateEscalationV1512],
  ['dose-calendar-v1512', doseCalendarV1512],
  ['appeal-path-v1505', appealPathV1505],
  ['preventive-cost-share-check', preventiveCostShareCheck],
  ['dpc-hsa-check', dpcHsaCheck],
  ['hsa-predeductible-check', hsaPredeductibleCheck],
  ['ma-criteria-check', maCriteriaCheck],
  ['payer-policy-diff', payerPolicyDiff],
  ['pa-metrics-compare', paMetricsCompare],
  ['pdc-star-v1513', pdcStarV1513],
  ['imid-rems-v1511', imidRemsV1511],
  ['benefits-v1505', benefitsV1505],
  ['therapy-cost-v1510', therapyCostV1510],
  ['denial-next-step-v1516', denialNextStepV1516],
  ['request-letters-v1504', requestLettersV1504],
  ['mfp-refund-v1510', mfpRefundV1510],
  ['pbm-reimbursement-v1510', pbmReimbursementV1510],
  ['nadac-margin', nadacMargin],
  ['asp-payment', aspPayment],
  ['chair-day-planner', chairDayPlanner],
  ['part-b-drug-coinsurance', partBDrugCoinsurance],
  ['part-b-or-d', partBOrD],
  ['lcd-diagnosis-check', lcdDiagnosisCheck],
  ['pharmacy-spread-check', pharmacySpreadCheck],
  ['claims-pct-medicare', claimsPctMedicare],
  ['preventive-owed', preventiveOwed],
  ['who-anemia-hb-v1550', whoAnemiaHbV1550],
  ['wasting-classify-v1548', wastingClassifyV1548],
  ['act-weight-band-dose-v1551', actWeightBandDoseV1551],
  ['severe-malaria-injectable-v1551', severeMalariaInjectableV1551],
  ['rectal-artesunate-prereferral-v1551', rectalArtesunatePrereferralV1551],
  ['malaria-pregnancy-treatment-v1551', malariaPregnancyTreatmentV1551],
  ['imci-ors-plan-v1546', imciOrsPlanV1546],
  ['cholera-rehydration-v1560', choleraRehydrationV1560],
  ['wbct20-v1555', wbct20V1555],
  ['who-rabies-pep-v1557', whoRabiesPepV1557],
  ['pph-who-2025-v1558', pphWho2025V1558],
  ['labor-care-guide-alert-v1558', laborCareGuideAlertV1558],
  ['vitamin-a-dose-child-v1550', vitaminADoseChildV1550],
  ['arpraziquantel-dose-v1562', arpraziquantelDoseV1562],
  ['chagas-stage-treatment-v1563', chagasStageTreatmentV1563],
  ['infant-arv-prophylaxis-v1554', infantArvProphylaxisV1554],
  ['who-pediatric-arv-dose-v1554', whoPediatricArvDoseV1554],
  ['newborn-temperature-who-v1559', newbornTemperatureWhoV1559],
  ['newborn-hypoglycemia-who-v1559', newbornHypoglycemiaWhoV1559],
  ['cutaneous-leishmaniasis-americas-v1563', cutaneousLeishmaniasisAmericasV1563],
  ['imci-oral-drug-bands-v1546', imciOralDrugBandsV1546],
  ['imci-prereferral-injectables-v1546', imciPrereferralInjectablesV1546],
  ['visceral-leishmaniasis-2026-v1563', visceralLeishmaniasis2026V1563],
  ['brazil-snakebite-antivenom-v1556', brazilSnakebiteAntivenomV1556],
  ['lee-white-clotting-time-v1556', leeWhiteClottingTimeV1556],
  ['brazil-scorpion-antivenom-v1556', brazilScorpionAntivenomV1556],
  ['brazil-spider-antivenom-v1556', brazilSpiderAntivenomV1556],
  ['brazil-lonomia-antivenom-v1556', brazilLonomiaAntivenomV1556],
  ['iron-supplement-who-v1550', ironSupplementWhoV1550],
  ['trachoma-grade-v1561', trachomaGradeV1561],
  ['op-atropine-titration-v1556', opAtropineTitrationV1556],
  ['scorpion-grade-india-v1556', scorpionGradeIndiaV1556],
  ['helminth-intensity-v1562', helminthIntensityV1562],
  ['schisto-community-treatment-v1562', schistoCommunityTreatmentV1562],
  ['lf-mda-regimen-v1562', lfMdaRegimenV1562],
  ['cystic-echinococcosis-stage-v1562', cysticEchinococcosisStageV1562],
  ['hat-treatment-v1563', hatTreatmentV1563],
  ['arbovirus-admission-check-v1563', arbovirusAdmissionCheckV1563],
  ['chikungunya-case-def-v1563', chikungunyaCaseDefV1563],
  ['zika-case-def-v1563', zikaCaseDefV1563],
  ['yellow-fever-case-def-v1563', yellowFeverCaseDefV1563],
  ['meningitis-who-2025-v1560', meningitisWho2025V1560],
  ['scrub-typhus-icmr-v1560', scrubTyphusIcmrV1560],
  ['buruli-ulcer-category-v1561', buruliUlcerCategoryV1561],
  ['yaws-test-and-treat-v1561', yawsTestAndTreatV1561],
  ['leprosy-reaction-prednisolone-v1561', leprosyReactionPrednisoloneV1561],
  ['leprosy-disability-grade-v1561', leprosyDisabilityGradeV1561],
  ['scabies-diagnosis-mda-v1561', scabiesDiagnosisMdaV1561],
  ['filarial-lymphedema-stage-v1561', filarialLymphedemaStageV1561],
  ['noma-stage-v1561', nomaStageV1561],
  ['who-hiv-staging-v1554', whoHivStagingV1554],
  ['who-advanced-hiv-v1554', whoAdvancedHivV1554],
  ['crag-screen-fluconazole-v1554', cragScreenFluconazoleV1554],
  ['infant-hiv-test-schedule-v1554', infantHivTestScheduleV1554],
  ['vivax-radical-cure-v1552', vivaxRadicalCureV1552],
  ['snake-antivenom-indication-v1555', snakeAntivenomIndicationV1555],
  ['snakebite-syndrome-v1555', snakebiteSyndromeV1555],
  ['antivenom-repeat-v1555', antivenomRepeatV1555],
  ['snake-neostigmine-trial-v1555', snakeNeostigmineTrialV1555],
  ['who-tpt-dose-v1553', whoTptDoseV1553],
  ['tb-4-month-eligibility-v1553', tb4MonthEligibilityV1553],
  ['leprosy-classify-mdt-v1561', leprosyClassifyMdtV1561],
  ['leprosy-pep-rifampicin-v1561', leprosyPepRifampicinV1561],
  ['who-cotrimoxazole-v1554', whoCotrimoxazoleV1554],
  ['diphtheria-antitoxin-dose-v1560', diphtheriaAntitoxinDoseV1560],
  ['enteric-fever-regimen-v1560', entericFeverRegimenV1560],
  ['who-anc-schedule-v1559', whoAncScheduleV1559],
  ['td-pregnancy-schedule-v1559', tdPregnancyScheduleV1559],
  ['newborn-size-category-v1559', newbornSizeCategoryV1559],
  ['f75-feed-volume-v1549', f75FeedVolumeV1549],
  ['f100-rutf-amount-v1549', f100RutfAmountV1549],
  ['sam-emergency-fluids-v1549', samEmergencyFluidsV1549],
  ['sam-weight-gain-v1549', samWeightGainV1549],
  ['primaquine-single-low-dose-v1552', primaquineSingleLowDoseV1552],
  ['iptp-sp-schedule-v1552', iptpSpScheduleV1552],
  ['smc-spaq-dose-v1552', smcSpaqDoseV1552],
  ['deworming-dose-who-v1550', dewormingDoseWhoV1550],
  ['foodborne-trematode-treatment-v1564', foodborneTrematodeTreatmentV1564],
  ['aware-child-oral-dose-v1564', awareChildOralDoseV1564],
  ['podoconiosis-stage-v1564', podoconiosisStageV1564],
  ['mtm-service-clock-v1638', mtmServiceClockV1638],
  ['opioid-cyp2d6-pediatric-check-v1640', opioidCyp2d6PediatricCheckV1640],
  ['dpyd-fluoropyrimidine-dose-v1635', dpydFluoropyrimidineDoseV1635],
  ['tpmt-nudt15-thiopurine-dose-v1635', tpmtNudt15ThiopurineDoseV1635],
  ['ugt1a1-irinotecan-label-v1635', ugt1a1IrinotecanLabelV1635],
  ['pgx-diplotype-phenotype-v1640', pgxDiplotypePhenotypeV1640],
  ['cyp2d6-activity-score-v1640', cyp2d6ActivityScoreV1640],
  ['cyp2d6-phenoconversion-v1640', cyp2d6PhenoconversionV1640],
  ['cpic-gene-drug-v1640', cpicGeneDrugV1640],
  ['pgx-panel-review-v1640', pgxPanelReviewV1640],
  ['hazardous-drug-list-check-v1630', hazardousDrugListCheckV1630],
  ['dea-number-check-v1637', deaNumberCheckV1637],
  ['siponimod-cyp2c9-dose-v1640', siponimodCyp2c9DoseV1640],
  ['eliglustat-cyp2d6-dose-v1640', eliglustatCyp2d6DoseV1640],
  ['pgx-label-dose-limit-v1640', pgxLabelDoseLimitV1640],
  ['partd-concurrent-use-measures-v1638', partdConcurrentUseMeasuresV1638],
  ['partd-opioid-measures-v1638', partdOpioidMeasuresV1638],
  ['glucose-supply-quantity-check-v1638', glucoseSupplyQuantityCheckV1638],
  ['supd-measure-v1638', supdMeasureV1638],
  ['lai-antipsychotic-missed-dose-v1639', laiAntipsychoticMissedDoseV1639],
  ['missed-dose-label-rule-v1639', missedDoseLabelRuleV1639],
  ['out-of-fridge-discard-date-v1639', outOfFridgeDiscardDateV1639],
  ['otc-child-label-dose-v1639', otcChildLabelDoseV1639],
  ['otc-daily-max-check-v1639', otcDailyMaxCheckV1639],
  ['depot-injection-window-v1639', depotInjectionWindowV1639],
  ['emergency-contraception-window-v1639', emergencyContraceptionWindowV1639],
  ['epinephrine-device-weight-band-v1639', epinephrineDeviceWeightBandV1639],
  ['nrt-step-schedule-v1639', nrtStepScheduleV1639],
  ['quantity-to-dispense-v1639', quantityToDispenseV1639],
  ['topical-quantity-ftu-v1639', topicalQuantityFtuV1639],
  ['oral-suspension-course-v1639', oralSuspensionCourseV1639],
  ['contraceptive-missed-pill-v1639', contraceptiveMissedPillV1639],
  ['contraception-start-backup-v1639', contraceptionStartBackupV1639],
  ['pharmacy-effective-rate-v1638', pharmacyEffectiveRateV1638],
  ['mtm-eligibility-check-v1638', mtmEligibilityCheckV1638],
  ['ccm-time-units-v1638', ccmTimeUnitsV1638],
  ['vaccine-interval-validity-v1638', vaccineIntervalValidityV1638],
  ['partd-dmp-criteria-check-v1638', partdDmpCriteriaCheckV1638],
  ['partd-opioid-safety-edit-v1638', partdOpioidSafetyEditV1638],
  ['partd-dmp-notice-clock-v1638', partdDmpNoticeClockV1638],
  ['ltc-mrr-tracker-v1638', ltcMrrTrackerV1638],
  ['partd-daily-cost-share-v1638', partdDailyCostShareV1638],
  ['partb-supply-dispensing-fee-v1638', partbSupplyDispensingFeeV1638],
  ['dmepos-refill-window-v1638', dmeposRefillWindowV1638],
  ['ltc-short-cycle-check-v1638', ltcShortCycleCheckV1638],
  ['partd-prompt-pay-clock-v1638', partdPromptPayClockV1638],
  ['partd-insulin-cost-cap-v1638', partdInsulinCostCapV1638],
  ['cost-of-dispensing-v1638', costOfDispensingV1638],
  ['medicaid-ful-check-v1638', medicaidFulCheckV1638],
  ['medicaid-drug-payment-check-v1638', medicaidDrugPaymentCheckV1638],
  ['partd-transition-fill-v1638', partdTransitionFillV1638],
  ['rx-pricing-math-v1638', rxPricingMathV1638],
  ['inventory-turns-v1638', inventoryTurnsV1638],
  ['med-pass-error-rate-v1638', medPassErrorRateV1638],
  ['psychotropic-prn-clock-v1638', psychotropicPrnClockV1638],
  ['gdr-attempt-check-v1638', gdrAttemptCheckV1638],
  ['ndc-gtin-convert-v1637', ndcGtinConvertV1637],
  ['gs1-drug-barcode-parser-v1637', gs1DrugBarcodeParserV1637],
  ['pppa-special-packaging-check-v1637', pppaSpecialPackagingCheckV1637],
  ['dscsa-dispenser-clocks-v1637', dscsaDispenserClocksV1637],
  ['dscsa-suspect-sample-size-v1637', dscsaSuspectSampleSizeV1637],
  ['dscsa-small-dispenser-check-v1637', dscsaSmallDispenserCheckV1637],
  ['unit-dose-repack-expiry-v1637', unitDoseRepackExpiryV1637],
  ['hw-generator-category-v1637', hwGeneratorCategoryV1637],
  ['cs-record-retention-v1637', csRecordRetentionV1637],
  ['cs-rx-transfer-check-v1637', csRxTransferCheckV1637],
  ['c2-rx-form-check-v1637', c2RxFormCheckV1637],
  ['otp-admission-clock-v1637', otpAdmissionClockV1637],
  ['oud-telemedicine-rx-window-v1637', oudTelemedicineRxWindowV1637],
  ['dea-registration-renewal-v1637', deaRegistrationRenewalV1637],
  ['cs-biennial-inventory-v1637', csBiennialInventoryV1637],
  ['dea-222-validity-v1637', dea222ValidityV1637],
  ['cs-theft-loss-clock-v1637', csTheftLossClockV1637],
  ['cs-five-percent-rule-v1637', csFivePercentRuleV1637],
  ['c5-otc-sale-limit-v1637', c5OtcSaleLimitV1637],
  ['otp-take-home-limit-v1637', otpTakeHomeLimitV1637],
  ['mat-injection-admin-deadline-v1637', matInjectionAdminDeadlineV1637],
  ['cs-disposal-clock-v1637', csDisposalClockV1637],
  ['cmea-sales-limit-v1637', cmeaSalesLimitV1637],
  ['antimicrobial-day-counter-v1636', antimicrobialDayCounterV1636],
  ['antibiogram-builder-v1636', antibiogramBuilderV1636],
  ['chelation-dose-v1636', chelationDoseV1636],
  ['med-admin-window-v1636', medAdminWindowV1636],
  ['surgical-prophylaxis-redose-v1636', surgicalProphylaxisRedoseV1636],
  ['nhsn-sir-v1655', nhsnSirV1655],
  ['hand-hygiene-compliance-v1689', handHygieneComplianceV1689],
  ['daly-v1690', dalyV1690],
  ['westgard-multirule-v1691', westgardMultiruleV1691],
  ['device-utilization-ratio-v1655', deviceUtilizationRatioV1655],
  ['device-infection-rate-v1655', deviceInfectionRateV1655],
  ['outbreak-attack-rates-v1655', outbreakAttackRatesV1655],
  ['hcp-exposure-clock-v1655', hcpExposureClockV1655],
  ['hcp-illness-return-date-v1655', hcpIllnessReturnDateV1655],
  ['osha-noise-dose-v1656', oshaNoiseDoseV1656],
  ['osha-standard-threshold-shift-v1656', oshaStandardThresholdShiftV1656],
  ['osha-lead-medical-removal-v1656', oshaLeadMedicalRemovalV1656],
  ['fmcsa-bp-certification-v1656', fmcsaBpCertificationV1656],
  ['fmcsa-hearing-standard-v1656', fmcsaHearingStandardV1656],
  ['osha-lead-airborne-pel-shift-v1656', oshaLeadAirbornePelShiftV1656],
  ['nursing-hppd-v1657', nursingHppdV1657],
  ['pbj-hours-per-resident-day-v1657', pbjHoursPerResidentDayV1657],
  ['pbj-case-mix-adjusted-hours-v1657', pbjCaseMixAdjustedHoursV1657],
  ['nursing-home-staffing-star-v1657', nursingHomeStaffingStarV1657],
  ['staff-turnover-rate-v1657', staffTurnoverRateV1657],
  ['fte-from-hours-v1657', fteFromHoursV1657],
  ['bed-occupancy-alos-v1657', bedOccupancyAlosV1657],
  ['overtime-agency-share-v1657', overtimeAgencyShareV1657],
  ['unit-budget-variance-v1657', unitBudgetVarianceV1657],
  ['case-mix-index-v1657', caseMixIndexV1657],
  ['ed-throughput-measures-v1657', edThroughputMeasuresV1657],
  ['staffing-grid-v1657', staffingGridV1657],
  ['levey-jennings-limits-v1658', leveyJenningsLimitsV1658],
  ['clia-pt-acceptance-v1658', cliaPtAcceptanceV1658],
  ['pt-event-score-v1658', ptEventScoreV1658],
  ['calibration-verification-v1658', calibrationVerificationV1658],
  ['turnaround-time-percentile-v1658', turnaroundTimePercentileV1658],
  ['incidence-prevalence-v1659', incidencePrevalenceV1659],
  ['mortality-measures-v1659', mortalityMeasuresV1659],
  ['ypll-v1659', ypllV1659],
  ['attributable-proportion-v1659', attributableProportionV1659],
  ['vaccine-effectiveness-v1659', vaccineEffectivenessV1659],
  ['smr-v1659', smrV1659],
  ['direct-age-standardization-v1659', directAgeStandardizationV1659],
  ['hardy-weinberg-carrier-v1660', hardyWeinbergCarrierV1660],
  ['residual-carrier-risk-v1660', residualCarrierRiskV1660],
  ['recessive-couple-risk-v1660', recessiveCoupleRiskV1660],
  ['x-linked-bayes-risk-v1660', xLinkedBayesRiskV1660],
  ['coefficient-of-relationship-v1660', coefficientOfRelationshipV1660],
  ['bayes-risk-table-v1660', bayesRiskTableV1660],
  ['acmg-variant-classify-v1697', acmgVariantClassifyV1697],
  ['max-credible-allele-frequency-v1697', maxCredibleAlleleFrequencyV1697],
  ['ddi-strength-classify-v1699', ddiStrengthClassifyV1699],
  ['dose-history-level-v1699', doseHistoryLevelV1699],
  ['two-compartment-params-v1699', twoCompartmentParamsV1699],
  ['emax-hill-effect-v1699', emaxHillEffectV1699],
  ['ddi-basic-screen-v1700', ddiBasicScreenV1700],
  ['ddi-static-aucr-v1700', ddiStaticAucrV1700],
  ['ddi-cr-ir-predict-v1700', ddiCrIrPredictV1700],
  ['enzyme-recovery-time-v1700', enzymeRecoveryTimeV1700],
  ['cyp-list-check-v1701', cypListCheckV1701],
  ['hrv-time-domain-v1704', hrvTimeDomainV1704],
  ['ectopy-burden-v1704', ectopyBurdenV1704],
  ['spo2-arms-accuracy-v1704', spo2ArmsAccuracyV1704],
  ['pwv-carotid-femoral-v1704', pwvCarotidFemoralV1704],
  ['hrv-frequency-domain-v1705', hrvFrequencyDomainV1705],
  ['eeg-band-power-v1705', eegBandPowerV1705],
  ['qrs-detect-trace-v1706', qrsDetectTraceV1706],
  ['tpa-eligibility-v1708', tpaEligibilityV1708],
  ['ischemia-time-clock-v1661', ischemiaTimeClockV1661],
  ['kdri-kdpi-v1717', kdriKdpiV1717],
  ['epts-score-v1843', eptsScoreV1843],
  ['sample-size-v1769', sampleSizeV1769],
  ['herd-immunity-v1772', herdImmunityV1772],
  ['donor-recipient-size-match-v1661', donorRecipientSizeMatchV1661],
  ['t-macs-v1662', tMacsV1662],
  ['adjusted-patient-days-v1636', adjustedPatientDaysV1636],
  ['au-rate-saar-v1636', auRateSaarV1636],
  ['cdi-labid-category-v1636', cdiLabidCategoryV1636],
  ['ddd-rate-v1636', dddRateV1636],
  ['botulism-antitoxin-dose-v1636', botulismAntitoxinDoseV1636],
  ['passive-immunization-dose-v1636', passiveImmunizationDoseV1636],
  ['pralidoxime-dose-v1636', pralidoximeDoseV1636],
  ['rsi-dose-sheet-v1636', rsiDoseSheetV1636],
  ['us-antivenom-dose-v1636', usAntivenomDoseV1636],
  ['thrombolytic-dose-v1636', thrombolyticDoseV1636],
  ['flumazenil-ladder-v1636', flumazenilLadderV1636],
  ['neostigmine-reversal-dose-v1636', neostigmineReversalDoseV1636],
  ['deferoxamine-acute-iron-v1636', deferoxamineAcuteIronV1636],
  ['nac-oral-regimen-v1636', nacOralRegimenV1636],
  ['fomepizole-schedule-v1636', fomepizoleScheduleV1636],
  ['dantrolene-mh-vials-v1636', dantroleneMhVialsV1636],
  ['chemo-dose-verify-v1635', chemoDoseVerifyV1635],
  ['relative-dose-intensity-v1635', relativeDoseIntensityV1635],
  ['chemo-organ-label-dose-v1635', chemoOrganLabelDoseV1635],
  ['chatelut-carboplatin-v1635', chatelutCarboplatinV1635],
  ['desensitization-12-step-v1635', desensitization12StepV1635],
  ['cumulative-dose-limit-v1635', cumulativeDoseLimitV1635],
  ['esa-chemo-dose-adjust-v1635', esaChemoDoseAdjustV1635],
  ['mesna-ifosfamide-schedule-v1635', mesnaIfosfamideScheduleV1635],
  ['glucarpidase-dose-v1635', glucarpidaseDoseV1635],
  ['it-methotrexate-age-dose-v1635', itMethotrexateAgeDoseV1635],
  ['hdmtx-leucovorin-rescue-v1635', hdmtxLeucovorinRescueV1635],
  ['gcsf-timing-check-v1635', gcsfTimingCheckV1635],
  ['rasburicase-dose-v1635', rasburicaseDoseV1635],
  ['dexrazoxane-ratio-dose-v1635', dexrazoxaneRatioDoseV1635],
  ['capecitabine-tablet-dose-v1635', capecitabineTabletDoseV1635],
  ['generator-breakthrough-check-v1635', generatorBreakthroughCheckV1635],
  ['radiation-distance-shielding-v1635', radiationDistanceShieldingV1635],
  ['patient-release-rg839-v1635', patientReleaseRg839V1635],
  ['nuc-med-breastfeeding-interruption-v1635', nucMedBreastfeedingInterruptionV1635],
  ['pediatric-administered-activity-v1635', pediatricAdministeredActivityV1635],
  ['radioactive-decay-v1635', radioactiveDecayV1635],
  ['radiopharm-dispense-volume-v1635', radiopharmDispenseVolumeV1635],
  ['rad-package-receipt-check-v1635', radPackageReceiptCheckV1635],
  ['ids-accountability-reconcile-v1635', idsAccountabilityReconcileV1635],
  ['nrc-medical-event-screen-v1635', nrcMedicalEventScreenV1635],
  ['rad-package-label-category-v1635', radPackageLabelCategoryV1635],
  ['occupational-dose-limit-check-v1635', occupationalDoseLimitCheckV1635],
  ['sealed-source-leak-test-v1635', sealedSourceLeakTestV1635],
  ['ind-safety-report-clock-v1635', indSafetyReportClockV1635],
  ['emergency-ind-clock-v1635', emergencyIndClockV1635],
  ['ind-annual-report-due-v1635', indAnnualReportDueV1635],
  ['trial-record-retention-v1635', trialRecordRetentionV1635],
  ['at-harm10-v1634', atHarm10V1634],
  ['ade-cost-avoidance-v1634', adeCostAvoidanceV1634],
  ['anticholinergic-list-score-v1634', anticholinergicListScoreV1634],
  ['stopp-start-v3-v1634', stoppStartV3V1634],
  ['two-by-two-effect-v1634', twoByTwoEffectV1634],
  ['stoppfall-check-v1634', stoppfallCheckV1634],
  ['peds-heparin-nomogram-v1634', pedsHeparinNomogramV1634],
  ['warfarin-inr-out-of-range-v1634', warfarinInrOutOfRangeV1634],
  ['ninja-nephrotoxin-exposure-v1634', ninjaNephrotoxinExposureV1634],
  ['riosord-v1634', riosordV1634],
  ['relative-infant-dose-v1634', relativeInfantDoseV1634],
  ['badri-adr-risk-v1634', badriAdrRiskV1634],
  ['liverpool-adr-causality-v1634', liverpoolAdrCausalityV1634],
  ['who-umc-causality-v1634', whoUmcCausalityV1634],
  ['gerontonet-adr-risk-v1634', gerontonetAdrRiskV1634],
  ['hartwig-adr-severity-v1634', hartwigAdrSeverityV1634],
  ['schumock-thornton-preventability-v1634', schumockThorntonPreventabilityV1634],
  ['dips-interaction-v1634', dipsInteractionV1634],
  ['mai-score-v1634', maiScoreV1634],
  ['sedative-load-v1634', sedativeLoadV1634],
  ['peds-warfarin-nomogram-v1634', pedsWarfarinNomogramV1634],
  ['budget-impact-pmpm-v1634', budgetImpactPmpmV1634],
  ['medrec-discrepancy-rate-v1634', medrecDiscrepancyRateV1634],
  ['inr-variability-v1634', inrVariabilityV1634],
  ['ncc-merp-index-v1634', nccMerpIndexV1634],
  ['fda-adverse-event-report-clock-v1634', fdaAdverseEventReportClockV1634],
  ['or-rr-to-nnt-v1634', orRrToNntV1634],
  ['disproportionality-2x2-v1634', disproportionality2x2V1634],
  ['icer-dominance-v1634', icerDominanceV1634],
  ['statin-ldl-reduction-v1633', statinLdlReductionV1633],
  ['levodopa-equivalent-dose-v1633', levodopaEquivalentDoseV1633],
  ['hf-gdmt-target-percent-v1633', hfGdmtTargetPercentV1633],
  ['lai-antipsychotic-start-v1633', laiAntipsychoticStartV1633],
  ['vitamin-iu-converter-v1633', vitaminIuConverterV1633],
  ['ppi-omeprazole-equivalent-v1633', ppiOmeprazoleEquivalentV1633],
  ['antidepressant-fluoxetine-equivalent-v1633', antidepressantFluoxetineEquivalentV1633],
  ['levothyroxine-start-dose-v1633', levothyroxineStartDoseV1633],
  ['aed-formulation-switch-v1633', aedFormulationSwitchV1633],
  ['transplant-formulation-switch-v1633', transplantFormulationSwitchV1633],
  ['label-formulation-switch-v1633', labelFormulationSwitchV1633],
  ['lamotrigine-titration-calendar-v1633', lamotrigineTitrationCalendarV1633],
  ['label-titration-calendar-v1633', labelTitrationCalendarV1633],
  ['esa-conversion-v1633', esaConversionV1633],
  ['iv-iron-course-v1633', ivIronCourseV1633],
  ['taper-calendar-v1633', taperCalendarV1633],
  ['buprenorphine-oud-product-switch-v1633', buprenorphineOudProductSwitchV1633],
  ['basal-insulin-switch-v1633', basalInsulinSwitchV1633],
  ['fentanyl-patch-initial-dose-v1633', fentanylPatchInitialDoseV1633],
  ['methadone-label-conversion-v1633', methadoneLabelConversionV1633],
  ['er-opioid-label-start-v1633', erOpioidLabelStartV1633],
  ['anticoag-switch-clock-v1633', anticoagSwitchClockV1633],
  ['doac-periprocedural-timing-v1633', doacPeriproceduralTimingV1633],
  ['glp1-titration-check-v1632', glp1TitrationCheckV1632],
  ['ketorolac-limit-check-v1632', ketorolacLimitCheckV1632],
  ['gi-drug-dose-check-v1632', giDrugDoseCheckV1632],
  ['hepatic-label-dose-v1632', hepaticLabelDoseV1632],
  ['mra-potassium-dose-check-v1632', mraPotassiumDoseCheckV1632],
  ['gout-drug-renal-dose-v1632', goutDrugRenalDoseV1632],
  ['bisphosphonate-renal-check-v1632', bisphosphonateRenalCheckV1632],
  ['tranexamic-acid-renal-dose-v1632', tranexamicAcidRenalDoseV1632],
  ['dofetilide-dose-algorithm-v1632', dofetilideDoseAlgorithmV1632],
  ['cardiac-renal-dose-check-v1632', cardiacRenalDoseCheckV1632],
  ['diabetes-drug-egfr-check-v1632', diabetesDrugEgfrCheckV1632],
  ['cns-renal-dose-check-v1632', cnsRenalDoseCheckV1632],
  ['nrti-renal-dose-v1632', nrtiRenalDoseV1632],
  ['gabapentinoid-renal-dose-v1632', gabapentinoidRenalDoseV1632],
  ['antiviral-renal-dose-v1632', antiviralRenalDoseV1632],
  ['lmwh-fondaparinux-dose-check-v1632', lmwhFondaparinuxDoseCheckV1632],
  ['iv-antithrombotic-renal-check-v1632', ivAntithromboticRenalCheckV1632],
  ['doac-dose-check-v1632', doacDoseCheckV1632],
  ['vanc-initial-dose-v1631', vancInitialDoseV1631],
  ['vanc-hd-dose-v1631', vancHdDoseV1631],
  ['vanc-continuous-infusion-v1631', vancContinuousInfusionV1631],
  ['valproate-albumin-normalized-v1631', valproateAlbuminNormalizedV1631],
  ['aminoglycoside-label-renal-v1631', aminoglycosideLabelRenalV1631],
  ['theophylline-label-dose-v1631', theophyllineLabelDoseV1631],
  ['busulfan-auc-dose-v1631', busulfanAucDoseV1631],
  ['arc-risk-scores-v1631', arcRiskScoresV1631],
  ['phenytoin-mm-dose-v1631', phenytoinMmDoseV1631],
  ['digoxin-label-dose-v1631', digoxinLabelDoseV1631],
  ['caffeine-citrate-dose-v1631', caffeineCitrateDoseV1631],
  ['lithium-level-check-v1631', lithiumLevelCheckV1631],
  ['fosphenytoin-load-rate-v1631', fosphenytoinLoadRateV1631],
  ['sawchuk-zaske-dosing-v1631', sawchukZaskeDosingV1631],
  ['kinetic-egfr-v1631', kineticEgfrV1631],
  ['crrt-drug-clearance-v1631', crrtDrugClearanceV1631],
  ['pk-steady-state-predict-v1631', pkSteadyStatePredictV1631],
  ['auc-trapezoid-v1631', aucTrapezoidV1631],
  ['tmic-beta-lactam-v1631', tmicBetaLactamV1631],
  ['iv-label-rate-check-v1630', ivLabelRateCheckV1630],
  ['iv-phosphate-order-check-v1630', ivPhosphateOrderCheckV1630],
  ['pn-micronutrient-volume-v1630', pnMicronutrientVolumeV1630],
  ['premixed-pn-rate-check-v1630', premixedPnRateCheckV1630],
  ['pn-amino-acid-order-v1630', pnAminoAcidOrderV1630],
  ['pn-order-summary-v1630', pnOrderSummaryV1630],
  ['in-use-discard-time-v1630', inUseDiscardTimeV1630],
  ['lipid-emulsion-dose-check-v1630', lipidEmulsionDoseCheckV1630],
  ['pn-calcium-phosphate-check-v1630', pnCalciumPhosphateCheckV1630],
  ['pn-aluminum-load-v1630', pnAluminumLoadV1630],
  ['mean-kinetic-temperature-v1630', meanKineticTemperatureV1630],
  ['storage-excursion-summary-v1630', storageExcursionSummaryV1630],
  ['reconstitution-concentration-v1630', reconstitutionConcentrationV1630],
  ['admixture-concentration-v1630', admixtureConcentrationV1630],
  ['cleanroom-class-check-v1630', cleanroomClassCheckV1630],
  ['room-air-changes-v1630', roomAirChangesV1630],
  ['compound-copy-check-v1629', compoundCopyCheckV1629],
  ['compound-anticipatory-limit-v1629', compoundAnticipatoryLimitV1629],
  ['hlb-blend-v1629', hlbBlendV1629],
  ['isotonicity-e-value-v1629', isotonicityEValueV1629],
  ['isotonicity-freezing-point-v1629', isotonicityFreezingPointV1629],
  ['ethanol-proof-v1629', ethanolProofV1629],
  ['apothecary-household-measures-v1629', apothecaryHouseholdMeasuresV1629],
  ['molecular-weight-v1629', molecularWeightV1629],
  ['salt-base-factor-v1629', saltBaseFactorV1629],
  ['meq-mmol-mg-v1629', meqMmolMgV1629],
  ['suppository-displacement-v1629', suppositoryDisplacementV1629],
  ['capsule-fill-v1629', capsuleFillV1629],
  ['formula-scale-v1629', formulaScaleV1629],
  ['api-potency-adjust-v1629', apiPotencyAdjustV1629],
  ['tablet-powder-source-v1629', tabletPowderSourceV1629],
  ['buffer-ph-v1629', bufferPhV1629],
  ['percent-ionized-v1629', percentIonizedV1629],
  ['dropper-calibration-v1629', dropperCalibrationV1629],
  ['serial-dilution-v1629', serialDilutionV1629],
  ['min-weighable-quantity-v1629', minWeighableQuantityV1629],
  ['aliquot-method-v1629', aliquotMethodV1629],
  ['specific-gravity-v1629', specificGravityV1629],
  ['alligation-v1629', alligationV1629],
  ['dilution-c1v1-v1629', dilutionC1v1V1629],
  ['mgso4-im-regimen-v1558', mgso4ImRegimenV1558],
  ['who-tb-fdc-dose-v1553', whoTbFdcDoseV1553],
  ['pc-dose-pole-v1562', pcDosePoleV1562],
  ['dengue-fluid-plan-v1563', dengueFluidPlanV1563],
  ['medicaid-ura-v1510', medicaidUraV1510],
  ['entity-340b-v1509', entity340bV1509],
  ['adherence-v1513', adherenceV1513],
  ['step-therapy-v1502', stepTherapyV1502],
  ['pa-criteria-v1502', paCriteriaV1502],
  ['magi-household-v1507', magiHouseholdV1507],
  ['ipledge-v1511', ipledgeV1511],
  ['compounding-bud-v1511', compoundingBudV1511],
  ['msp-lis-v1507', mspLisV1507],
  ['hospice-cap-v1514', hospiceCapV1514],
  ['nurse-staffing-ratio-check-v1396', nurseStaffingRatioCheckV1396],
  ['ca-wpv-report-clock-v1396', caWpvReportClockV1396],
  ['mandatory-overtime-check-v1396', mandatoryOvertimeCheckV1396],
  ['staffing-committee-check-v1396', staffingCommitteeCheckV1396],
  ['tx-workplace-violence-plan-audit-v1396', txWorkplaceViolencePlanAuditV1396],
  ['tx-safe-harbor-decision-aid-v1396', txSafeHarborDecisionAidV1396],
  ['nursing-home-staffing-check-v1396', nursingHomeStaffingCheckV1396],
  ['reportable-condition-urgency-v1395', reportableConditionUrgencyV1395],
  ['safe-haven-infant-check-v1394', safeHavenInfantCheckV1394],
  ['tici-v960', ticiV960],
  ['sad-persons-v701', sadPersonsV701],
  ['edinburgh-claudication-v702', edinburghClaudicationV702],
  ['reimers-migration-percentage-v703', reimersMigrationPercentageV703],
  ['caton-deschamps-v704', catonDeschampsV704],
  ['pi-ll-mismatch-v705', piLlMismatchV705],
  ['leeds-enthesitis-index-v706', leedsEnthesitisIndexV706],
  ['amsler-krumeich-v707', amslerKrumeichV707],
  ['meniere-aao-hns-v708', meniereAaoHnsV708],
  ['opioid-risk-tool-v709', opioidRiskToolV709],
  ['g8-geriatric-v710', g8GeriatricV710],
  ['ausdrisk-v711', ausdriskV711],
  ['mna-sf-v712', mnaSfV712],
  ['eoss-v713', eossV713],
  ['prostate-health-index-v714', prostateHealthIndexV714],
  ['bewe-v715', beweV715],
  ['dmft-caries-v716', dmftCariesV716],
  ['pederson-difficulty-v717', pedersonDifficultyV717],
  ['ellis-tooth-fracture-v718', ellisToothFractureV718],
  ['kennedy-edentulous-v719', kennedyEdentulousV719],
  ['angle-malocclusion-v720', angleMalocclusionV720],
  ['plaque-control-record-v721', plaqueControlRecordV721],
  ['loe-silness-gingival-index-v722', loeSilnessGingivalIndexV722],
  ['silness-loe-plaque-index-v723', silnessLoePlaqueIndexV723],
  ['miller-gingival-recession-v724', millerGingivalRecessionV724],
  ['glickman-furcation-v725', glickmanFurcationV725],
  ['isi-v726', isiV726],
  ['fois-v727', foisV727],
  ['hhie-s-v728', hhieSV728],
  ['abc-scale-v729', abcScaleV729],
  ['sds-dependence-v730', sdsDependenceV730],
  ['ibfat-v731', ibfatV731],
  ['fss-v732', fssV732],
  ['chalder-fatigue-v733', chalderFatigueV733],
  ['phq15-v734', phq15V734],
  ['k6-v735', k6V735],
  ['smast-v737', smastV737],
  ['cage-aid-v738', cageAidV738],
  ['mayo-olecranon-v739', mayoOlecranonV739],
  ['walch-glenoid-v740', walchGlenoidV740],
];

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

// Parse the { id, name, group, clinical } of every UTILITIES row from app.js
// text. Rows are single-line `  { id: '...', name: '...', group: '...', ...,
// clinical: true|false }`, verified by scripts/check-catalog-truth.mjs's count
// regex. Returns a Map keyed by id.
function parseUtilities() {
  const text = readFileSync(join(ROOT, 'app.js'), 'utf8');
  const start = text.indexOf('const UTILITIES = [');
  if (start === -1) throw new Error('mcp/catalog: cannot locate UTILITIES in app.js');
  let depth = 0;
  let i = text.indexOf('[', start);
  let end = -1;
  for (; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '[') depth += 1;
    else if (ch === ']') { depth -= 1; if (depth === 0) { end = i; break; } }
  }
  if (end === -1) throw new Error('mcp/catalog: cannot locate end of UTILITIES array');
  const body = text.slice(start, end);
  const rows = new Map();
  const rowRe = /\{\s*id:\s*'([^']+)',\s*name:\s*'((?:\\.|[^'])*)',\s*group:\s*'([^']*)'[^}]*?clinical:\s*(true|false)\b/g;
  let m;
  while ((m = rowRe.exec(body)) !== null) {
    rows.set(m[1], { id: m[1], name: m[2].replace(/\\'/g, "'"), group: m[3], clinical: m[4] === 'true' });
  }
  return rows;
}

// spec-v50 §3 clinical-posture disclaimer carried on every compute/describe.
export const DISCLAIMER = 'This is a computed quantity for decision support, not a treat / escalate / prescribe order. The value and its interpretation are the cited source’s; the decision stays with the clinician and local protocol.';

// spec-v629: non-clinical (billing / coding / administrative) calculators carry a
// domain-appropriate disclaimer instead of the clinical one. A payment estimate or
// a format check is decision support against payer rules and published schedules,
// not a guarantee of payment, coverage, or compliance.
export const ADMIN_DISCLAIMER = 'This is an administrative computation for decision support, not a guarantee of payment, coverage, coding correctness, or regulatory compliance. Verify against the current payer policy, fee schedule, and code set before relying on it.';

function buildRegistry() {
  const utilities = parseUtilities();
  const registry = new Map();
  const errors = [];

  for (const [moduleName, entries] of ADAPTER_MODULES) {
    for (const a of entries) {
      const { id, compute, summary } = a;
      // spec-v1168: one kind, one spelling, normalised once here so that the
      // schema, the coercion, and every probe and sweep that filters on `kind`
      // all see the same thing. `boolean` and `bool` were both in use -- 698
      // fields on the wrong side of a `=== 'bool'` test, published to agents as
      // free-text strings. An unknown kind is now an error rather than a silent
      // fall-through to string.
      const fields = Array.isArray(a.fields) ? normalizeFieldKinds(a.fields) : a.fields;
      if (!id) { errors.push(`${moduleName}: adapter with no id`); continue; }
      if (registry.has(id)) { errors.push(`${id}: duplicate adapter`); continue; }
      const util = utilities.get(id);
      if (!util) { errors.push(`${id}: not present in UTILITIES (app.js)`); continue; }
      // spec-v629: the clinical-only fence is lifted. Exposure is opt-in by the
      // existence of an adapter, so a non-clinical (billing/coding/admin) tile is
      // exposed only when someone writes one; the clinical flag now selects the
      // disclaimer domain (see ADMIN_DISCLAIMER) rather than gating exposure.
      const meta = META[id];
      if (!meta) { errors.push(`${id}: no META entry`); continue; }
      if (!Array.isArray(fields) || fields.length === 0) { errors.push(`${id}: no fields`); continue; }
      const badKind = fields.find((f) => !FIELD_KINDS.includes(f.kind));
      if (badKind) { errors.push(`${id}: field "${badKind.dom}" has unknown kind "${badKind.kind}" (expected ${FIELD_KINDS.join(' | ')})`); continue; }
      if (typeof compute !== 'function') { errors.push(`${id}: compute is not a function`); continue; }
      if (typeof summary !== 'string' || summary.length < 8) { errors.push(`${id}: missing summary`); continue; }

      const toArgs = typeof a.toArgs === 'function' ? a.toArgs : makeToArgs(fields);
      const formatResult = typeof a.formatResult === 'function' ? a.formatResult : (raw) => raw;

      registry.set(id, {
        id,
        module: moduleName,
        name: util.name,
        group: util.group,
        clinical: util.clinical,
        specialties: meta.specialties || [],
        summary,
        fields,
        inputSchema: fieldSchema(fields),
        compute,
        toArgs,
        formatResult,
        validate: (inputs) => validateInputs(inputs, fields),
        citation: meta.citation || null,
        // spec-v942: a citation naming two or more papers carries a labelled
        // list instead of one link. `citationUrl` stays the primary source so
        // no caller that reads only that field loses its link; `citationUrls`
        // carries the whole set.
        citationUrl: meta.citationUrl
          || (Array.isArray(meta.citationUrls) && meta.citationUrls.length ? meta.citationUrls[0].url : null),
        citationUrls: Array.isArray(meta.citationUrls) && meta.citationUrls.length
          ? meta.citationUrls.map((e) => ({ label: e.label, url: e.url }))
          : null,
        citationAccessed: meta.citationAccessed || null,
        interpretation: meta.interpretation || null,
        example: meta.example || null,
        // spec-v630: the curated related-tile graph (from META), already used by
        // the site's "Related tools" links. describe_calculator filters it to the
        // exposed set so every returned id is itself describable/computable.
        related: Array.isArray(meta.related) ? meta.related : [],
      });
    }
  }

  if (errors.length) {
    throw new Error('mcp/catalog: registry assembly failed:\n  ' + errors.join('\n  '));
  }
  // The tiles the website has and this server does not. Exposure is opt-in by
  // the existence of an adapter, so this is every row of UTILITIES with no
  // adapter behind it -- the document generators, the reference tables and the
  // time-dependent timers, tracked as accountable exceptions in
  // docs/mcp-coverage.md.
  //
  // Kept rather than discarded because an agent that names one of them is
  // asking about a real tool, and answering with the nearest RANKED
  // calculator is answering the wrong question: find_calculator returned
  // `cosyntropin-stim` for "Prior-Auth Packet Linter".
  const unexposed = new Map();
  for (const [id, util] of utilities) {
    if (!registry.has(id)) unexposed.set(id, { id, name: util.name, group: util.group });
  }
  return { registry, totalTiles: utilities.size, unexposed };
}

const { registry, totalTiles, unexposed } = buildRegistry();

export const REGISTRY = registry;
export const TOTAL_TILES = totalTiles;
export const UNEXPOSED = unexposed;

export function getCalculator(id) { return registry.get(id) || null; }
export function allCalculators() { return [...registry.values()]; }
export function coverageCount() { return registry.size; }

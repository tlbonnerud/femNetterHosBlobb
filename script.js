const skjermDisp = document.getElementById("skjermDisp")
const skjerm = document.getElementById("skjerm")
const main = document.getElementById("main")
const Llysknapp = document.getElementById("Llys")
const Hlysknapp = document.getElementById("Hlys")
const HdørKnapp = document.getElementById("Hdør")
const LdørKnapp = document.getElementById("Ldør")
const kameraKnapp = document.getElementById("kamera")
const rom1Knapp = document.getElementById("rom1")
const kart = document.getElementById("kart")
const dørKnapper = document.getElementById("dørknapper")
const cam1knapp = document.getElementById("cam1")
const cam2knapp = document.getElementById("cam2")
const cam3knapp = document.getElementById("cam3")
const cam6knapp = document.getElementById("cam6")
const cam5knapp = document.getElementById("cam5")
const startGameBTN = document.getElementById("startGameOverlay")
let bilder1 = ["bilder/bilde1.jpeg", "bilder/bilde2.jpeg"];
let timeLeftGame = 360
let power = timeLeftGame*1.5
let usage = 1
let time = 0
let spillSlutt = localStorage.getItem("spillFerdig") === "true"
let poengsum = 0
let points = 0


// import { api, game_id_string } from "./api.js"
// let api = null

let gameStarted = false
let gameCompleted = false


async function completeGame(score) {
  if (!gameStarted || gameCompleted) return
  gameCompleted = true
  try {
    await api.completeGame({
      body: {
        game_id: game_id_string,
        score,
      },
      responseStyle: "data",
      throwOnError: true,
      credentials: "include",
    });
    console.log("Complete");
  } catch (e) {
    console.error(e, "Error completing game");
  }
}

async function startGame() {
  if (gameStarted) return
  try {
    await api.startGame({
      body: {
        game_id: game_id_string,
      },
      responseStyle: "data",
      throwOnError: true,
      credentials: "include",
    });
    gameStarted = true

    console.log("Starting game");
  } catch (e) {
    if (e.detail === "Invalid Credentials") {
      window.location.href = "/auth";
      return;
    }
    if (e.detail === "You have no tries left for this game!") {
      alert("Du har brukt opp alle forsøkene dine!");
    }
    console.error(e, "Error starting game");
  }
}

startGameBTN.addEventListener("click", ()=>{
    console.log("startGame!")
    // startGameBTN.classList.toggle("isHidden")
    startGameBTN.classList.toggle("isHidden")

    // startGame()
})


const changePicture = (bilder,index) => {
    skjermDisp.src = bilder[index]
    console.log("hello?")
}
// changePicture(bilder, 0)
let lys = false


let index = 0


skjerm.addEventListener("click", ()=>{

// changePicture(bilder, 1)

})


const timeoutId = setTimeout(() => {
  console.log("Executed after 2 seconds.");
}, 2000);
const timeoutId1 = setTimeout(() => {
  console.log("Executed after 2 seconds.");
}, 2000);

const timerInSeconds = (seconds) => {
    return new Promise((resolve) =>{
        const endTime = Date.now() + seconds * 1000

        const timer = setInterval(() => {

            const remainingMS = endTime - Date.now()
            if (remainingMS < 0){
                clearInterval(timer)
                console.log("times up")
                resolve(true)
                return true;
            }
            // const secondsLeft = Math.ceil(remainingMS/1000)
            const secondsLeft = Math.floor(remainingMS/1000)
            console.log(`seconds left: ${secondsLeft}`)

        }, 250)
    })

}


const randomInt = (dif) => {
    let random = Math.random()*dif
    return Math.floor(random)
}
console.log(randomInt(100))

// const RandomBildeEndring = async (difficullity) => {

//     await timerInSeconds(randomInt(difficullity*10))
//     let bildeNR = Math.floor(Math.random()*2)
//     console.log("neo har skjedd", bildeNR)
//     // changePicture(bilder1, bildeNR)

// }

// RandomBildeEndring(0.4)

const normaliser = (states) => {
    const state = {...states}
    if (state.Hdør) state.Hlys = false
    if (state.Ldør) state.Llys = false

    if (!state.Hlys) {state.monsterR = false, state.fiskR = false, state.krigerR = false}
    if (!state.Llys) {state.monsterL = false, state.fiskL = false, state.krigerL = false}

    return state
}


class frame {
    constructor(Hdør, Ldør, Hlys, Llys, fiskL, monsterL, krigerL,fiskR, monsterR, krigerR, tomForStrøm, img){ //parse true eller false inn for allevarianeme
        this.Hdør = Hdør
        this.Ldør = Ldør
        this.Hlys = Hlys
        this.Llys = Llys
        this.fiskR = fiskR
        this.monsterR = monsterR
        this.krigerR = krigerR
        this.fiskL = fiskL
        this.monsterL = monsterL
        this.krigerL = krigerL
        this.tomForStrøm = tomForStrøm
        this.img = img
    }

    // checkMatch(otherState){
    //     return Object.keys(otherState).every(key => this[key] === otherState[key]);
    // }    
    checkMatch(otherState){
        console.log(otherState)
        const state = normaliser(otherState)

        return Object.keys(state).every(key => this[key] === state[key]);
    }

}

let path1 = ["rom1", "rom2", "rom3", "rom4"]
let path2 = ["rom1", "rom5", "rom6", "rom7"]
let rom = ["rom1", "rom2", "rom3", "rom4", "rom5", "rom6", "rom7"]

let enemyPos = {
    fisk: "rom1",
    monster: "rom1",
    kriger: "rom1"
}


const randomBool = () => {
    return Math.random() > 0.5 
}


// Et rom er opptatt hvis en blob står der. Rom1 er unntaket: der kan flere være samtidig
const isRoomOccupied = (rom) => rom !== "rom1" && Object.values(enemyPos).includes(rom)

const blobMove = (pos) => {
    const index1 = path1.indexOf(pos)
    const index2 = path2.indexOf(pos)

    let kandidater

    if (index1 === 0 || index2 === 0) {
        // I krysset: ett eller to steg inn på begge stiene
        kandidater = [path1[1], path1[2], path2[1], path2[2]]
    } else {
        const path = index1 !== -1 ? path1 : path2
        const index = index1 !== -1 ? index1 : index2
        if (index === -1) return pos
        kandidater = [path[index + 1],path[index + 1] , path[index - 1], path[index-2]]
    }

    // Fjern rom som ikke finnes eller er opptatt
    const ledige = kandidater.filter(rom => rom !== undefined && !isRoomOccupied(rom))

    if (ledige.length === 0) return pos // sperret inne: bli stående
    return ledige[Math.floor(Math.random() * ledige.length)]
}


//                                                     Hdør   Ldør   Hlys   Llys   fiskL  monsL  krigL  fiskR  monsR  krigR  tomStrøm  img
// Ingen blobber
let Scene1BothOpen                      = new frame(false, false, false, false, false, false, false, false, false, false, false, "bilder/Scene1Hell/Scene1BothOpen.png")
let Scene1DualDoorClosed                = new frame(true,  true,  false, false, false, false, false, false, false, false, false, "bilder/Scene1Hell/Scene1DualDoorClosed.png")
let Scene1LeftDoorClosed                = new frame(false, true,  false, false, false, false, false, false, false, false, false, "bilder/Scene1Hell/Scene1LeftDoorClosed.png")
let Scene1RightDoorClosed               = new frame(true,  false, false, false, false, false, false, false, false, false, false, "bilder/Scene1Hell/Scene1RightDoorClosed.png")
let Scene1BothOpenLightsOff             = new frame(false, false, false, false, false, false, false, false, false, false, true,  "bilder/Scene1Hell/Scene1BothOpenLightsOff.png")

// Lys på, ingen blobber
let Scene1LightLeftOpenRight            = new frame(false, false, false, true,  false, false, false, false, false, false, false, "bilder/Scene1Hell/Scene1LightLeftOpenRight (1).png")
let Scene1LightRightOpenLeft            = new frame(false, false, true,  false, false, false, false, false, false, false, false, "bilder/Scene1Hell/Scene1LightRightOpenLeft.png")
let Scene1LightLeftClosedRight          = new frame(true,  false, false, true,  false, false, false, false, false, false, false, "bilder/Scene1Hell/Scene1LightLeftClosedRight (1).png")
let Scene1LightRightClosedLeft          = new frame(false, true,  true,  false, false, false, false, false, false, false, false, "bilder/Scene1Hell/Scene1LightRightClosedLeft.png")

// BlobA (fisk)
let Scene1BlobALeftLightLeft            = new frame(false, false, false, true,  true,  false, false, false, false, false, false, "bilder/Scene1Hell/Scene1BlobALeftLightLeft.png")
let Scene1BlobALeftLightBoth            = new frame(false, false, true,  true,  true,  false, false, false, false, false, false, "bilder/Scene1Hell/Scene1BlobALeftLightBoth.png")
let Scene1BlobARightLightRight          = new frame(false, false, true,  false, false, false, false, true,  false, false, false, "bilder/Scene1Hell/Scene1BlobARightLightRight.png")
let Scene1BlobARightLightBoth           = new frame(false, false, true,  true,  false, false, false, true,  false, false, false, "bilder/Scene1Hell/Scene1BlobARightLightBoth.png")
let Scene1BlobALeftBlobBRightLightBoth  = new frame(false, false, true,  true,  true,  false, false, false, true,  false, false, "bilder/Scene1Hell/Scene1BlobALeftBlobBRightLightBoth.png")
let Scene1BlobALeftBlobCRightLightBoth  = new frame(false, false, true,  true,  true,  false, false, false, false, true,  false, "bilder/Scene1Hell/Scene1BlobALeftBlobCRightLightBoth.png")

// BlobB (monster)
let Scene1BlobBLeftLightLeft            = new frame(false, false, false, true,  false, true,  false, false, false, false, false, "bilder/Scene1Hell/Scene1BlobBLeftLightLeft.png")
let Scene1BlobBLeftLightBoth            = new frame(false, false, true,  true,  false, true,  false, false, false, false, false, "bilder/Scene1Hell/Scene1BlobBLeftLightBoth.png")
let Scene1BlobBLeftLightLeftClosedRight = new frame(true,  false, false, true,  false, true,  false, false, false, false, false, "bilder/Scene1Hell/Scene1BlobBLeftLightLeftClosedRight.png")
let Scene1BlobBRightLightRight          = new frame(false, false, true,  false, false, false, false, false, true,  false, false, "bilder/Scene1Hell/Scene1BlobBRightLightRight.png")
let Scene1BlobBRightLightBoth           = new frame(false, false, true,  true,  false, false, false, false, true,  false, false, "bilder/Scene1Hell/Scene1BlobBRightLightBoth.png")
let Scene1BlobBLeftBlobARightLightBoth  = new frame(false, false, true,  true,  false, true,  false, true,  false, false, false, "bilder/Scene1Hell/Scene1BlobBLeftBlobARightLightBoth.png")
let Scene1BlobBLeftBlobCRightLightBoth  = new frame(false, false, true,  true,  false, true,  false, false, false, true,  false, "bilder/Scene1Hell/Scene1BlobBLeftBlobCRightLightBoth.png")

// BlobC (kriger)
let Scene1BlobCLeftLightLeft            = new frame(false, false, false, true,  false, false, true,  false, false, false, false, "bilder/Scene1Hell/Scene1BlobCLeftLightLeft.png")
let Scene1BlobCLeftLightBoth            = new frame(false, false, true,  true,  false, false, true,  false, false, false, false, "bilder/Scene1Hell/Scene1BlobCLeftLightBoth.png")
let Scene1BlobCLeftLightLeftClosedRight = new frame(true,  false, false, true,  false, false, true,  false, false, false, false, "bilder/Scene1Hell/Scene1BlobCLeftLightLeftClosedRight.png")
let Scene1BlobCRightLightRight          = new frame(false, false, true,  false, false, false, false, false, false, true,  false, "bilder/Scene1Hell/Scene1BlobCRightLightRight.png")
let Scene1BlobCRightLightBoth           = new frame(false, false, true,  true,  false, false, false, false, false, true,  false, "bilder/Scene1Hell/Scene1BlobCRightLightBoth.png")
let Scene1BlobCLeftBlobARightLightBoth  = new frame(false, false, true,  true,  false, false, true,  true,  false, false, false, "bilder/Scene1Hell/Scene1BlobCLeftBlobARightLightBoth.png")
let Scene1BlobCLeftBlobBRightLightBoth  = new frame(false, false, true,  true,  false, false, true,  false, true,  false, false, "bilder/Scene1Hell/Scene1BlobCLeftBlobBRightLightBoth.png")

// Sammensatte bilder (laget av eksisterende renders)
let Scene1LightBoth                      = new frame(false, false, true,  true,  false, false, false, false, false, false, false, "bilder/Scene1Hell/Scene1LightBoth.png")
let Scene1BlobALeftLightLeftClosedRight  = new frame(true,  false, false, true,  true,  false, false, false, false, false, false, "bilder/Scene1Hell/Scene1BlobALeftLightLeftClosedRight.png")
let Scene1BlobARightLightRightClosedLeft = new frame(false, true,  true,  false, false, false, false, true,  false, false, false, "bilder/Scene1Hell/Scene1BlobARightLightRightClosedLeft.png")
let Scene1BlobBRightLightRightClosedLeft = new frame(false, true,  true,  false, false, false, false, false, true,  false, false, "bilder/Scene1Hell/Scene1BlobBRightLightRightClosedLeft.png")
let Scene1BlobCRightLightRightClosedLeft = new frame(false, true,  true,  false, false, false, false, false, false, true,  false, "bilder/Scene1Hell/Scene1BlobCRightLightRightClosedLeft.png")

let bilder = [
    Scene1BothOpen, Scene1DualDoorClosed, Scene1LeftDoorClosed, Scene1RightDoorClosed, Scene1BothOpenLightsOff,
    Scene1LightLeftOpenRight, Scene1LightRightOpenLeft, Scene1LightLeftClosedRight, Scene1LightRightClosedLeft,
    Scene1BlobALeftLightLeft, Scene1BlobALeftLightBoth, Scene1BlobARightLightRight, Scene1BlobARightLightBoth,
    Scene1BlobALeftBlobBRightLightBoth, Scene1BlobALeftBlobCRightLightBoth,
    Scene1BlobBLeftLightLeft, Scene1BlobBLeftLightBoth, Scene1BlobBLeftLightLeftClosedRight,
    Scene1BlobBRightLightRight, Scene1BlobBRightLightBoth,
    Scene1BlobBLeftBlobARightLightBoth, Scene1BlobBLeftBlobCRightLightBoth,
    Scene1BlobCLeftLightLeft, Scene1BlobCLeftLightBoth, Scene1BlobCLeftLightLeftClosedRight,
    Scene1BlobCRightLightRight, Scene1BlobCRightLightBoth,
    Scene1BlobCLeftBlobARightLightBoth, Scene1BlobCLeftBlobBRightLightBoth,
    Scene1LightBoth, Scene1BlobALeftLightLeftClosedRight, Scene1BlobARightLightRightClosedLeft,
    Scene1BlobBRightLightRightClosedLeft, Scene1BlobCRightLightRightClosedLeft,
]


let kameraState = {
    oppe: false,
    rom: 0,
}
let currentState = {
    Hdør: false,
    Ldør: false,
    Hlys: false,
    Llys: false,
    fiskR: false,
    monsterR: false,
    krigerR: false,
    fiskL: true,
    monsterL: false,
    krigerL: false,
    tomForStrøm: false,
}

AndreRomState = {
    rom1: {
        fisk: true,
        monster: true,
        kriger: true
    },
    rom3: {
        fisk: false,
        monster: false,
        kriger: false
    },
    rom4: {
        fisk: false,
        monster: false,
        kriger: false
    },
    rom5: {
        fisk: false,
        monster: false,
        kriger: false
    },
    rom6: {
        fisk: false,
        monster: false,
        kriger: false
    },
    rom7: {
        fisk: false,
        monster: false,
        kriger: false
    },
}
// console.log(orgFrame.checkMatch(currentState))

let kameraRomm = "rom1"
// const ScrollKamera = (kameraState, romBilder) => {
//     if (kameraState.oppe){
//         skjermDisp.src = kameraRomm
//     }
// }

const TrueChangePicture = (currentState, frames) => {
    frames.forEach(element => {
        // console.log(element)
        console.log("hello? oeac", element.checkMatch(currentState))
        
        if(element.checkMatch(currentState)){
            console.log(element)
            skjermDisp.src = element.img
            return
        }
    });
}

function toggleNoise() {
    document.getElementById("noise").classList.toggle("isHidden")
}

const batteryUsageDivs = document.getElementById("batteryUsage").children

const oppdaterUsage = () => {
    usage = 1
    if (kameraState.oppe) usage++
    for (const key of ["Hdør", "Ldør", "Hlys", "Llys"]) {
        if (currentState[key]) usage++
    }
    usage = Math.min(usage, 4)

    for (let i = 0; i < batteryUsageDivs.length; i++) {
        batteryUsageDivs[i].classList.toggle("isHidden", i >= usage)
    }
}

const toggleKamera = (kameraState) => {
    kameraState.oppe = !kameraState.oppe
    oppdaterUsage()
    dørKnapper.classList.toggle("isHidden")
    kart.classList.toggle("isHidden")

    if(kameraState.oppe){
        byttKameraVinkel(kameraState.rom || "rom2")   // sist viste kamera, rom2 første gang

    }else{
        TrueChangePicture(currentState, bilder)
    }
    toggleNoise();
}

const stateSwitch = (state, key) => {
    if (!kameraState.oppe && !spillSlutt){
        const side = key[0]
        const erLys = key.endsWith("lys")

        if (erLys && state[side + "dør"]) return

        state[key] = !state[key]
        if (!erLys && state[key]) state[side + "lys"] = false

        oppdaterUsage()
        TrueChangePicture(currentState, bilder)
        console.log(currentState)
    }

}
const oppdaterDørState = () => {
    for (const navn of ["fisk", "monster", "kriger"]) {
        currentState[navn + "L"] = enemyPos[navn] === "rom4"   // venstre dør
        currentState[navn + "R"] = enemyPos[navn] === "rom7"   // høyre dør
    }
    // TrueChangePicture(currentState, bilder)
}

const hvemErI = (rom) => Object.keys(enemyPos).filter(navn => enemyPos[navn] === rom)

// ===== NYE SCENER: kamerabilder (Scene2-5) =====
// Blob-bokstaver som i Scene1-bildene: A = fisk, B = monster, C = kriger
// Hvilket rom som bruker hvilken scene er en gjetning - bytt om på nøklene hvis det er feil
const scenePath = "bilder/Scene1Hell/"
const kameraBilder = {
    rom1: // Scene6 - eneste rom der flere kan stå samtidig
    {
        tom:                   scenePath + "Scene6Empty.png",
        fisk:                  scenePath + "Scene6Monster3.png",
        monster:               scenePath + "Scene6Monster1.png",
        kriger:                scenePath + "Scene6Monster2.png",
        "fisk+monster":        scenePath + "Scene6Monster3Monster1.png",
        "fisk+kriger":         scenePath + "Scene6Monster3Monster2.png",
        "monster+kriger":      scenePath + "Scene6Monster1Monster2.png",
        "fisk+monster+kriger": scenePath + "Scene6Monster1Monster2Monster3.png", // sammensatt av de andre Scene6-bildene
    },
    rom2: // Scene2
    {
        tom:                   scenePath + "Scene2Empty.png",
        fisk:                  scenePath + "Scene2Monster1.png",
        monster:               scenePath + "Scene2Monster2.png",
        kriger:                scenePath + "Scene2Monster3.png",
    },
    rom3: // Scene3
    {
        tom:                   scenePath + "Scene3Empty.png",
        fisk:                  scenePath + "Scene3Monster1.png",
        monster:               scenePath + "Scene3Monster3.png",
        kriger:                scenePath + "Scene3Monster2.png",
    },
    rom5: // Scene4
    {
        tom:                   scenePath + "Scene4Empty.png",
        fisk:                  scenePath + "Scene4Monster3.png",
        monster:               scenePath + "Scene4Monster1.png",
        kriger:                scenePath + "Scene4Monster2.png",
    },
    rom6: // Scene5
    {
        tom:                   scenePath + "Scene5Empty.png",
        fisk:                  scenePath + "Scene5Monster3.png",
        monster:               scenePath + "Scene5Monster1.png",
        kriger:                scenePath + "Scene5Monster2.png",
    },
}

// Gir riktig bilde for et rom ut fra hvem som står der akkurat nå
const kameraBildeFor = (rom) => {
    const scene = kameraBilder[rom]
    if (!scene) return null
    // fast rekkefølge så nøkkelen alltid blir f.eks. "fisk+kriger" (bare rom1 kan ha flere)
    const hvem = ["fisk", "monster", "kriger"].filter(navn => enemyPos[navn] === rom)
    return scene[hvem.join("+") || "tom"]
}

const randomMovmentOfEnemy = async (navn, difficullity) => {
    while (!spillSlutt) {
        await timerInSeconds(difficullity)
        enemyPos[navn] = blobMove(enemyPos[navn]) // lagre den nye posisjonen
        oppdaterDørState()
        oppdaterBilde()
        if (enemyPos[navn] === "rom7" || enemyPos[navn] ===  "rom4"){
            timerInSeconds(difficullity*10)
            console.log("bro chiller i siste rommet og er trunde:===>")
        }
        console.log(navn, enemyPos[navn])
    }
}

const batteryPercentage = document.getElementById("batteryPercentage")

const loosePower = async() => {
    while(!spillSlutt){
        await timerInSeconds(1)
        power -= usage
        batteryPercentage.innerHTML = Math.max(0, Math.round((100/(timeLeftGame*1.5))*power)) + "%"
        if(power <= 0){
            console.log("you lost")
            currentState.tomForStrøm = true
            completeGame(timeClock)
            return
        }
    }
}

const timeLeftDiv = document.getElementById("time")
let timeClock = 0

const updateTime = async() => {
    while(!spillSlutt){
        await timerInSeconds(timeLeftGame/6)
        timeClock += 1
        timeLeftDiv.innerHTML = timeClock + " AM"
    }
}
const updatePoint = async() => {
    while(true){
        await timerInSeconds(timeLeftGame/100)
        points += 1
    }
}

updateTime()

const byttKameraVinkel = (rom) => {
    kameraState.rom = rom
    const bilde = kameraBildeFor(rom)
    if (bilde) skjermDisp.src = bilde
}

// Tegner skjermen på nytt: kamerabildet hvis kameraet er oppe, ellers kontoret
const oppdaterBilde = () => {
    if (spillSlutt) return
    if (kameraState.oppe) {
        byttKameraVinkel(kameraState.rom)
    } else {
        TrueChangePicture(currentState, bilder)
    }
}


let noise = document.getElementById("noise");

function Random() {
    return Math.round(Math.random()*500)
}

function RandomizePosition() {
    noise.style.top = ""+Random()-500+"px"
    noise.style.left = ""+Random()-500+"px"
    console.log("nih")
}







const jumpscareTid = 5000
const jumpscareBilder = {
    fisk: "bilder/Scene1Hell/JumpscareBlobA.png",
    monster: "bilder/Scene1Hell/JumpscareBlobB.png",
    kriger: "bilder/Scene1Hell/JumpscareBlobC.png",
}
const dørStart = {
    fisk: null,
    monster: null,
    kriger: null,
}

const visSluttskjerm = () => {
    const sluttskjerm = document.createElement("div")
    sluttskjerm.id = "sluttskjerm"
    sluttskjerm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;background:black;color:white;z-index:9999;font-family:sans-serif"
    sluttskjerm.innerHTML = `<h1>Game over</h1><p>Poengsum: ${localStorage.getItem("poengsum") || 0}</p>`
    document.body.appendChild(sluttskjerm)
}

const avsluttSpill = () => {
    localStorage.setItem("spillFerdig", "true")
    localStorage.setItem("poengsum", poengsum)
}

const jumpscare = (navn) => {
    spillSlutt = true
    avsluttSpill()
    document.getElementById("overlay").classList.add("isHidden")
    dørKnapper.classList.add("isHidden")
    kart.classList.add("isHidden")
    kameraKnapp.classList.add("isHidden")
    noise.classList.add("isHidden")
    skjerm.style.backgroundColor = "black"
    skjermDisp.src = jumpscareBilder[navn]
    setTimeout(visSluttskjerm, 2000)
}

const sjekkJumpscare = () => {
    if (spillSlutt) {
        clearInterval(jumpscareIntervall)
        return
    }
    for (const navn of ["fisk", "monster", "kriger"]) {
        const side = enemyPos[navn] === "rom4" ? "L" : enemyPos[navn] === "rom7" ? "H" : null
        if (side === null || currentState[side + "dør"]) {
            dørStart[navn] = null
            continue
        }
        if (dørStart[navn] === null) dørStart[navn] = Date.now()
        if (Date.now() - dørStart[navn] > jumpscareTid) {
            jumpscare(navn)
            return
        }
    }
}

const jumpscareIntervall = setInterval(sjekkJumpscare, 100)

randomMovmentOfEnemy("fisk", 20 )
randomMovmentOfEnemy("kriger", 20)
randomMovmentOfEnemy("monster", 20)
startGame()
loosePower()

HdørKnapp.addEventListener("click", () => {
    console.log("hoyre")
    stateSwitch(currentState, "Hdør")


} )

LdørKnapp.addEventListener("click", () => {
    stateSwitch(currentState, "Ldør")
} )

Hlysknapp.addEventListener("click", () => {
    stateSwitch(currentState, "Hlys")
} )
Llysknapp.addEventListener("click", () => {
    stateSwitch(currentState, "Llys")
} )
TrueChangePicture(currentState, bilder)
kameraKnapp.addEventListener("mouseenter", ()=>{
    toggleKamera(kameraState)
})

cam1knapp.addEventListener("click", ()=>{
    byttKameraVinkel("rom1")
})
cam2knapp.addEventListener("click", ()=>{
    byttKameraVinkel("rom2")
})
cam3knapp.addEventListener("click", ()=>{
    byttKameraVinkel("rom3")
})
cam5knapp.addEventListener("click", ()=>{
    byttKameraVinkel("rom5")
})
cam6knapp.addEventListener("click", ()=>{
    byttKameraVinkel("rom6")
})


const intervalId = setInterval(RandomizePosition, 83.33/2);

if (spillSlutt) visSluttskjerm()
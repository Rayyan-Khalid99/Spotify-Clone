let songInfo = [];
let currentSong;
let cards = [];

function attachEndedListener(audio) {
    audio.addEventListener("ended", () => {
        let index = songInfo.findIndex(obj => audio.src.endsWith(obj.URL));

        let nextIndex = index + 1;

        if (nextIndex < songInfo.length) {
            let nextSong = songInfo[nextIndex];
            let cards = document.querySelectorAll(".songs .card");

            playMusics(nextSong.URL, cards[nextIndex]);
        }
    });
}



async function getSongs(folder) {
    let fetched = await fetch(`http://127.0.0.1:3000/songs`);
    let intoText = await fetched.text();
    let songs = []
    let div = document.createElement("div")
    div.innerHTML = intoText;
    let as = div.getElementsByTagName("a")
    for (const a of as) {
        if (a.href.endsWith(".mp3")) {
            songs.push(a.href)
        }
    }

    return songs
}

function playMusics(music, name) {

    // Make the progress bar set to zero (0)
    document.querySelector(".progress-bar").style.width = "0%"

    // make the volume bar set to zero (0)
    document.querySelector(".progress-vol").style.width = "100%"


    if (currentSong) {
        currentSong.pause();
        currentSong.currentTime = 0;
    }

    currentSong = new Audio(music)
    attachEndedListener(currentSong)
    currentSong.play();




    //change the image of Play
    document.querySelector(".play img").src = "/Assets/pause.svg";

    // Change the current Time to 0:00
    document.querySelector(".current-time").innerHTML = "0:00";

    // Set total time to the time of the current Song
    currentSong.addEventListener("loadedmetadata", () => {
        let totalMin = Math.floor(currentSong.duration / 60);
        let totalSecs = Math.floor(currentSong.duration % 60);
        if (totalSecs < 10) totalSecs = "0" + totalSecs;
        totalTime = `${totalMin}:${totalSecs}`;
        document.querySelector(".total-time").innerHTML = totalTime;
    })

    // calculate the time played of current song after each second
    currentSong.addEventListener("timeupdate", () => {
        let cT = currentSong.currentTime;
        let tT = currentSong.duration;
        let totalMin = Math.floor(currentSong.currentTime / 60);
        let totalSecs = Math.floor(currentSong.currentTime % 60);
        if (totalSecs < 10) totalSecs = "0" + totalSecs;
        currenttime = `${totalMin}:${totalSecs}`
        document.querySelector(".current-time").innerHTML = currenttime;
        let percentDone = (cT / tT) * 100;
        document.querySelector(".progress-bar").style.width = `${percentDone}%`
    })

    let songNameFromCard = document.querySelector(".song-info>.card .info>.name");

    songNameFromCard.innerHTML = `${name.querySelector(".name").innerHTML}`

}

async function main() {
    let songs = await getSongs("hello");

    let songName = [];
    // Filter the song name from the song array and make an object songInfo containing both URL and name of the song
    for (let song of songs) {

        let decoded = song.replaceAll("%5C", " ").split("/ songs")[1].split(".mp3")[0].replaceAll("%20", " ");
        songInfo.push({ name: decoded, URL: song })
    }

    // Adding in HTML
    for (let i = 0; i <= songInfo.length - 1; i++) {
        let name = songInfo[i].name;
        let URL = songInfo[i].URL;

        let div = document.createElement("div");
        div.classList.add("card");
        div.dataset.url = URL;
        div.innerHTML = `
                        <div class="img"><img src="" alt="img"></div>
                        <div class="info">
                            <div class="name">${name}</div>
                            <div class="Artist">Rayyan</div>
                        </div>`;


        let songsList = document.querySelector(".songs")
        songsList.append(div)
        cards.push(div)
    }

    // Play songs from the list 

    Array.from(document.querySelectorAll(".songs>.card")).forEach((e) => {
        e.addEventListener("click", () => {
            playMusics(e.dataset.url, e)
        })
    })

    //Pause or play the song

    let play = document.querySelector(".play");

    play.addEventListener("click", () => {

        if (!currentSong) return;

        if (currentSong.paused) {
            currentSong.play()
            play.firstElementChild.src = "/Assets/pause.svg"
        } else {
            currentSong.pause();
            play.firstElementChild.src = "/Assets/play.svg"

        }
    })


    if (songInfo.length > 0) {

        let firstCard = document.querySelector(".songs .card");

        if (firstCard) {

            currentSong = new Audio(firstCard.dataset.url);
            attachEndedListener(currentSong);
            document.querySelector(".play img").src = "/Assets/play.svg";

            let sonInfoInPlaybar = document.querySelector(".playbar>.song-info>.card>.info>.name")
            sonInfoInPlaybar.innerHTML = firstCard.querySelector(".info .name").innerHTML;

            // Set total time to the time of the current Song
            currentSong.addEventListener("loadedmetadata", () => {
                let totalMin = Math.floor(currentSong.duration / 60);
                let totalSecs = Math.floor(currentSong.duration % 60);
                if (totalSecs < 10) totalSecs = "0" + totalSecs;
                totalTime = `${totalMin}:${totalSecs}`;
                document.querySelector(".total-time").innerHTML = totalTime;
            })

            // calculate the time played of current song after each second
            currentSong.addEventListener("timeupdate", () => {
                let cT = currentSong.currentTime;
                let tT = currentSong.duration;
                let totalMin = Math.floor(currentSong.currentTime / 60);
                let totalSecs = Math.floor(currentSong.currentTime % 60);
                if (totalSecs < 10) totalSecs = "0" + totalSecs;
                currenttime = `${totalMin}:${totalSecs}`
                document.querySelector(".current-time").innerHTML = currenttime;
                let percentDone = (cT / tT) * 100;
                document.querySelector(".progress-bar").style.width = `${percentDone}%`
            })

            document.querySelector(".progress-vol").style.width = "100%"


        }
    }

    let container = document.querySelector(".wrapper-progress-bar");
    let bar = document.querySelector(".progress-bar");
    let isDragging = false;
    let wasPlaying = false;

    function updateSeek(e) {
        let widthOfWrapper = container.getBoundingClientRect();
        let offset = e.clientX - widthOfWrapper.left;
        let percent = Math.min(Math.max(offset / widthOfWrapper.width, 0), 1);
        bar.style.width = (percent * 100) + "%";

        if (currentSong) {
            currentSong.currentTime = percent * currentSong.duration;
        }
    }

    container.addEventListener("click", e => {
        updateSeek(e)
    })

    bar.addEventListener("mousedown", e => {
        if (!currentSong) return;
        isDragging = true;
        wasPlaying = !(currentSong.paused)
        currentSong.pause();
        updateSeek(e)
        e.preventDefault();
    });

    document.addEventListener("mousemove", e => {
        if (isDragging) updateSeek(e);
    });

    document.addEventListener("mouseup", e => {
        if (!currentSong) return;
        if (isDragging) {
            updateSeek(e);
            if (wasPlaying) currentSong.play();
        }
        isDragging = false;
    });


    document.querySelector(".next").addEventListener("click", () => {
        let indexOfCurrentSongInSongs = songs.indexOf(currentSong.src)

        if (indexOfCurrentSongInSongs < songs.length - 1) {
            let cards = document.querySelectorAll(".songs .card");
            playMusics(songs[indexOfCurrentSongInSongs + 1], cards[indexOfCurrentSongInSongs + 1])

        }
    })

    document.querySelector(".previos").addEventListener("click", () => {

        let indexOfCurrentSongInSongs = songs.indexOf(currentSong.src)

        if (indexOfCurrentSongInSongs > 0) {
            let cards = document.querySelectorAll(".songs .card");
            playMusics(songs[indexOfCurrentSongInSongs - 1], cards[indexOfCurrentSongInSongs - 1])
        }
    })

    let wrapperVol = document.querySelector(".wrapper-volume");
    let progressVol = wrapperVol.querySelector(".progress-vol");

    let isDraggingVol = false;
    let lastVol = 1;

    function updateVol(e, wrapper) {
        let widthOfWrapper = wrapper.getBoundingClientRect();
        let offset = e.clientX - widthOfWrapper.left;
        let percent = Math.min(Math.max(offset / widthOfWrapper.width, 0), 1);

        wrapper.querySelector(".progress-vol").style.width = (percent * 100) + "%";

        if (currentSong) {
            currentSong.volume = percent;
        }

        lastVol = percent;
    }

    wrapperVol.addEventListener("click", (e) => {
        updateVol(e, wrapperVol);
    });

    progressVol.addEventListener("mousedown", (e) => {
        if (!currentSong) return;
        isDraggingVol = true;
        e.preventDefault();
    });

    document.addEventListener("mousemove", (e) => {
        if (isDraggingVol) updateVol(e, wrapperVol);
    });

    document.addEventListener("mouseup", (e) => {
        if (isDraggingVol) {
            updateVol(e, wrapperVol);
        }
        isDraggingVol = false;
    });

    let mute = false
    let muteImg = false

    document.querySelector(".volume img").addEventListener("click", (e) => {
        if (!currentSong) return;
        if (currentSong.volume > 0) {
            lastVolume = currentSong.volume;
            currentSong.volume = 0;
            progressVol.style.width = "0%";
            if (!muteImg) {
                e.target.src = "/Assets/mute.svg"
                muteImg = true;
            }

        } else {
            currentSong.volume = lastVolume;
            progressVol.style.width = (lastVolume * 100) + "%";
            e.target.src = "/Assets/speaker.svg"
            muteImg = false;
        }
    });


}

main();


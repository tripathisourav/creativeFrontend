import {gsap} from "gsap";
import './style.css'
import ScrollTrigger from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger)


// const box = document.querySelector('.box')
// gsap.to('.box', )
// gsap.to(['.box', '.box1', '.box2'], )


// ending state 
// gsap.to('.box', {
//     x: 500, // default px
//     duration: 2, // default sec
//     delay: 0.6
// })


// starting state
// gsap.from('.box', {
//     x: 500, 
//     duration: 2,
//     delay: 0.6
// })



// gsap.fromTo('.box', {
//     x: 0, 
    
// }, {
//     x:400,
//     y:200,
//     duration: 1,
//     delay: 0.6
// })

// custom properties

// const obj = {
//     a: 0,
// }

// gsap.to(obj, {
//     a:100,
//     onUpdate: () => {
//         console.log(obj.a);
//     },
// });

// direct animation like transform translate
// gsap.set(".box", {
//   x: 100,
//   opacity: 0.5,
//   rotation: 45
// });

// easing
// gsap.to('.box', {
//     x:800,
//     duration: 1.5,
//     delay: 0.6,
//     // ease: 'power2.inOut'
//     // ease: 'back.inOut(1.7)'
//     // ease: 'bounce.inOut(1.7)'
//     ease: 'expo.inOut(1.7)',
//     // repeat: 2,
//     // repeat: -1, // infinite times
//     repeat: 3,
//     yoyo: true // yoyo helps running animation back and forth 
//     // repeat 3 hoga toh 2 baar box aange jayega 2 baar peeche 3 repetations of animation  
// })


// gsap.to('.box',{
//     x: 500,
//     duration: 1.4,
//     delay: 0.6,
//     ease: 'power2.inOut',

//     onStart: () => {
//         console.log('animation started')
//     },

//     onComplete: () => {
//         console.log('animation completed')
//     },

//     onUpdate: () => {
//         console.log('frames') // animation completed in number of frames answer
//     }
// })


// stagger 

// gsap.to('.box', {
//     x:200,
//     duration:1.3,
//     ease: 'power4.out',
//     delay: 0.6,
//     // stagger: 0.2,
//     // stagger: -0.2, // neeche se upar
//     stagger: {
//         each: 0.1,
//         from: 'edges'
//     }, 
// })


// gsap.from('h1 span', {
//     yPercent: 100,
//     opacity: 0,
//     duration:1,
//     ease: 'expo.out',
//     stagger: {
//         each: -0.08,
//         from: 'random'
//     }, 
// })


// sequence of multiple animation - Timeline



// gsap.to('.box',{
//     x: 200,
//     duration: 1.4,
//     delay: 0.6,
//     ease: 'power2.inOut',
// })

// gsap.to('.box1',{
//     x: 200,
//     duration: 1.4,
//     delay: 2,
//     ease: 'power2.inOut',
// })

// gsap.to('.box2',{
//     x: 200,
//     duration: 1.4,
//     delay: 3.4,
//     ease: 'power2.inOut',
// })

// gsap.to('.box3',{
//     x: 200,
//     duration: 1.4,
//     delay: 4.8,
//     ease: 'power2.inOut',
// })


// const tl = gsap.timeline()

// tl.to('.box',{
//     x: 200,
//     duration: 1.4,
//     delay: 0.6,
//     ease: 'power2.inOut',
// }).to('.box1',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// }).to('.box2',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// }).to('.box3',{
//     x: 200,
//     duration: 1.4,
//     delay: 0.6,
//     ease: 'power2.inOut',
// })


// position parameters

// const tl = gsap.timeline()

// // types
// // "<" current block ka starting time upar wale block ke starting time ke barabar ho jayega 
// // "-=" upar wale block ke dest pahuchne se pehle hi chla dega
// // "+=" 
// // jin boxes pe same label woh saath chalenga 

// tl.to('.box',{
//     x: 200,
//     duration: 1.4,
//     delay: 0.6,
//     ease: 'power2.inOut',
// }).to('.box1',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// }, "<").to('.box2',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// }, "+=0.4").to('.box3',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// } , "-=0.4").to('.box4',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// }, "<"+'0.2')


// tl.to('.box',{
//     x: 200,
//     duration: 1.4,
//     // delay: 0.6,
//     ease: 'power2.inOut',
// }, "sorv").to('.box1',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// }, "<").to('.box2',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// }, "sorv-=0.2")


// let count = 0;

// const lc = document.querySelector('.loaderCount h1')

// const interval = setInterval(() => {
//     count++;
//     lc.innerHTML = `${count}%`

//     if(count == 100) {
//         clearInterval(interval);
//     }
// }, 20);


// function landingAnimation() {
//     const tl = gsap.timeline();

//     tl.to('.loaderCount', { // Fixed capital 'C'
//         opacity: 0,
//         duration: 1.6,
//         ease: 'power3.inOut',
//     })
//     .to('.loader', {
//         yPercent: -100,
//         duration: 1.2,
//         ease: 'expo.out'
//     })
//     .from('.background img', {
//         scale: 1.2,
//         duration: 1.2,
//         ease: 'expo.out'
//     }, '-=0.8') // Starts 0.8s before the loader finishes
//     .from('.heading h1', {
//         yPercent: 100, // 100% is usually enough with overflow: hidden
//         duration: 1.5,
//         ease: 'expo.out'
//     }, '-=1') // Starts slightly overlapping with the background zoom
//     .from('.subheading h2', {
//         yPercent: 100, 
//         duration: 1.5,
//         ease: 'expo.out'
//     }, '-=0.8');
// }

// landingAnimation(); // Make sure you're actually calling the function!


// const play = document.querySelector('.play');
// const pause = document.querySelector('.pause');
// const restart = document.querySelector('.restart');
// const reverse = document.querySelector('.reverse');
// const seek = document.querySelector('.seek');



// const tl = gsap.timeline({paused: true})


// tl.to('.box',{
//     x: 200,
//     duration: 1.4,
//     delay: 0.6,
//     ease: 'power2.inOut',
// })
// .to('.box1',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// }, "<")
// .to('.box2',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// }, "+=0.4").addLabel('srv')
// .to('.box3',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// } , "-=0.4")
// .to('.box4',{
//     x: 200,
//     duration: 1.4,
//     ease: 'power2.inOut',
// }, "<"+'0.2')

// play.addEventListener('click', () => {
//     tl.play()
// })

// pause.addEventListener('click', () => {
//     tl.pause()
// })

// reverse.addEventListener('click', () => {
//     tl.reverse()
// })

// restart.addEventListener('click', () => {
//     tl.restart()
// })

// seek.addEventListener('click', () => {
//     tl.seek('srv')
// })



// nested timeline

// const loadingTimeline = () => {
//     return gsap.timeline().to(Element, {})
// }

// const navbarTimeline = () => {
//     return gsap.timeline().to(Element, {})
// }


// const master = gsap.timeline();

// master.add(loadingTimeline, "-0.4").add(navbarTimeline);




// gsap.to('.box', {
//     x: 500, 
//     duration: 1.3, 
//     ease: 'power4.out',
//     scrollTrigger: {
//         trigger: ".box",
//         start: 'top 30%',
//         end: 'top 10%',
//         scrub: true, // scroll pe animation hoga
//         // scrub: 1,
//         pin: true,
//     },
// })


// gsap.to('.box', {
//     x: 500, 
//     duration: 1.3, 
//     ease: 'power4.out',
//     scrollTrigger: {
//         trigger: ".page2",
//         start: 'top top',
//         end: 'top -40%',
//         scrub: true, // scroll pe animation hoga
//         // scrub: 1,
//         pin: true,
//         // onEnter: () => {},
//         // onLeave: () => {},
//         // onUpdate: () => {},
//         // onEnterBack: () => {},
//         // onLeaveBack: () => {},
//     },
// })


gsap.set('.imageDiv', {
    scale: 0.3,
})

gsap.set('.content', {
    gap: '20rem'
})

const tl = gsap.timeline({
    scrollTrigger: {
        trigger: ".page2",
        start: 'top top',
        end: 'top -100%',
        scrub: true, 
        pin: true,
    },
})

tl.to('.imageDiv', {
    scale: 1,
    ease: 'power4.out',
}).to('.content', {
    gap: '7rem'
}, '<');

echo "# creativeFrontend" >> README.md
git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/tripathisourav/creativeFrontend.git
git push -u origin main
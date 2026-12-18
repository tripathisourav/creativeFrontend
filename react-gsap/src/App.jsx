import React, { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import './App.css'
import AnimateOnX from './components/AnimateOnX'

gsap.registerPlugin(useGSAP)

const App = () => {
  // const boxRef = useRef(null)
  const boxRef = useRef([])
  const containerRef = useRef(null);

  const { contextSafe } = useGSAP(() => {
    gsap.to(boxRef.current, {
      x: 200,
      duration: 1,
      delay: 0.5,
      stagger: 0.2
    })
  }, { scope: containerRef.current, dependencies: [], revertOnUpdate: true }) // scope de deta hai ki kha elememt search krna hai rather then pura folder chaanna
  // revertonupdate for optimization

  return (
    <div ref={containerRef}>
      {/* <div ref={boxRef} className="box"> */}
        {/* <button onClick={(contextSafe(() => {
          gsap.to()
        }))}>
          Click me 
        </button> */}

        {/* <AnimateOnX>
          <div className="box"></div>
        </AnimateOnX>

        <AnimateOnX>
          <div className="box1"></div>
        </AnimateOnX> */}
      {/* </div> */}

      <div ref={(el) => boxRef.current.push(el)} className="box"></div>
      <div ref={(el) => boxRef.current.push(el)} className="box"></div>
      <div ref={(el) => boxRef.current.push(el)} className="box"></div>
    </div>
  )
}

export default App

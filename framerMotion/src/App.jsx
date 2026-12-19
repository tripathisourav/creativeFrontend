import React, { useState } from 'react'
import './App.css'
import { AnimatePresence, motion } from 'motion/react'


const App = () => {

  // const boxVarient = {
  //   hidden: {
  //     opacity: 0,
  //   },
  //   visible: {
  //     opacity: 1,
  //     x: 500,
  //     transition: { duration: 1, ease: 'easeInOut' }
  //   },
  //   sl: {
  //     marginBottom: '2rem'
  //   }
  // };

  // const containerVarient = {
  //   hidden: {},
  //   visible: {
  //     transition: { delayChildren: 0.1, staggerChildren: 0.35 }
  //   }
  // };

  const [show, setShow] = useState(false)

  return (
    // <div>
    //   <div className="page"></div>
    //   <motion.div
    //     initial={{ opacity: 0, scale: 0.7 }}
    //     transition={{ duration: 1, /*delay: 0.1,*/ ease: 'easeInOut' }}
    //     // animate={{ x: 500, opacity: 1 }}
    //     className="box"
    //     // whileHover={{scale: 1.4}}
    //     whileInView={{opacity:1, scale: 1}}
    //     whileTap={{ scale: 0.8 }}
    //     viewport={{ once: false, amount: 0.5 }}
    //   />
    //   <div className="page"></div>
    // </div>

    <div>


      {/* <motion.div
          variants={boxVarient}
          initial="hidden"
          transition={{ duration: 1, delay: 0.1, ease: 'easeInOut' }}
          animate={['visible', 'sl']}
          className="box"
        />

        <motion.div
          variants={boxVarient}
          initial="hidden"
          transition={{ duration: 1, delay: 0.1, ease: 'easeInOut' }}
          animate={['visible', 'sl']}
          className="box"
        />

        <motion.div
          variants={boxVarient}
          initial="hidden"
          transition={{ duration: 1, delay: 0.1, ease: 'easeInOut' }}
          animate={['visible', 'sl']}
          className="box"
        />

        <motion.div
          variants={boxVarient}
          initial="hidden"
          transition={{ duration: 1, delay: 0.1, ease: 'easeInOut' }}
          animate={['visible', 'sl']}
          className="box"
        /> */}

      {/* <motion.div initial="hidden" animate='visible' variants={containerVarient} className="container">
        <motion.div
          variants={boxVarient}
          className="box"
        />

        <motion.div
          variants={boxVarient}
          className="box"
        />

        <motion.div
          variants={boxVarient}
          className="box"
        />

        <motion.div
          variants={boxVarient}
          className="box"
        />
      </motion.div> */}



      <button onClick={() => {
        setShow((prev) => !prev);
      }}>Close</button>

      <AnimatePresence>
        {show && <motion.div initial={{ opacity: 0, y: 300 }} animate={{ opacity: 1, y: 0 }} exit={{opacity: 0, y:300}} transition={{ duration: 0.8 }} className='box'> {" "} </motion.div>}
      </AnimatePresence>

    </div >
  )
}

export default App

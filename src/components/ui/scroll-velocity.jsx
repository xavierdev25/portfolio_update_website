import { useRef, useLayoutEffect, useState, useMemo, memo } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from "framer-motion";

function useElementWidth(ref) {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    function updateWidth() {
      if (ref.current) {
        setWidth(ref.current.offsetWidth);
      }
    }
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [ref]);

  return width;
}

const wrap = (min, max, v) => {
  const range = max - min;
  const mod = (((v - min) % range) + range) % range;
  return mod + min;
};

const VelocityText = memo(
  ({
    children,
    baseVelocity,
    scrollContainerRef,
    className = "",
    damping = 50,
    stiffness = 400,
    numCopies = 6,
    velocityMapping = { input: [0, 1000], output: [0, 5] },
    parallaxClassName = "",
    scrollerClassName = "",
    parallaxStyle = {},
    scrollerStyle = {},
  }) => {
    const baseX = useMotionValue(0);
    const scrollOptions = useMemo(
      () => (scrollContainerRef ? { container: scrollContainerRef } : {}),
      [scrollContainerRef]
    );

    const { scrollY } = useScroll(scrollOptions);
    const scrollVelocity = useVelocity(scrollY);
    const smoothVelocity = useSpring(scrollVelocity, {
      damping,
      stiffness,
    });

    const velocityFactor = useTransform(
      smoothVelocity,
      velocityMapping.input,
      velocityMapping.output,
      { clamp: false }
    );

    const copyRef = useRef(null);
    const copyWidth = useElementWidth(copyRef);

    const x = useTransform(baseX, (v) => {
      if (copyWidth === 0) return "0px";
      return `${wrap(-copyWidth, 0, v)}px`;
    });

    const directionFactor = useRef(1);

    useAnimationFrame((_, delta) => {
      let moveBy = directionFactor.current * baseVelocity * (delta / 1000);

      const currentVelocity = velocityFactor.get();
      if (currentVelocity < 0) {
        directionFactor.current = -1;
      } else if (currentVelocity > 0) {
        directionFactor.current = 1;
      }

      moveBy += directionFactor.current * moveBy * currentVelocity;
      baseX.set(baseX.get() + moveBy);
    });

    const spans = useMemo(() => {
      const elements = [];
      for (let i = 0; i < numCopies; i++) {
        elements.push(
          <span className={`flex-shrink-0 ${className}`} key={i} ref={i === 0 ? copyRef : null}>
            {children}
          </span>
        );
      }
      return elements;
    }, [children, className, numCopies]);

    return (
      <div className={`${parallaxClassName} relative overflow-hidden`} style={parallaxStyle}>
        <motion.div
          className={`${scrollerClassName} flex text-center font-sans text-4xl font-bold tracking-[-0.02em] whitespace-nowrap drop-shadow md:text-[5rem] md:leading-[5rem]`}
          style={{ x, ...scrollerStyle }}
        >
          {spans}
        </motion.div>
      </div>
    );
  }
);

VelocityText.displayName = "VelocityText";

export const ScrollVelocity = ({
  scrollContainerRef,
  texts = [],
  velocity = 100,
  className = "",
  damping = 50,
  stiffness = 400,
  numCopies = 6,
  velocityMapping = { input: [0, 1000], output: [0, 5] },
  parallaxClassName = "",
  scrollerClassName = "",
  parallaxStyle = {},
  scrollerStyle = {},
}) => {
  const sharedConfig = useMemo(
    () => ({
      scrollContainerRef,
      damping,
      stiffness,
      numCopies,
      velocityMapping,
      parallaxClassName,
      scrollerClassName,
      parallaxStyle,
      scrollerStyle,
    }),
    [
      scrollContainerRef,
      damping,
      stiffness,
      numCopies,
      velocityMapping,
      parallaxClassName,
      scrollerClassName,
      parallaxStyle,
      scrollerStyle,
    ]
  );

  const textElements = useMemo(
    () =>
      texts.map((text, index) => (
        <VelocityText
          key={index}
          className={className}
          baseVelocity={index % 2 !== 0 ? -velocity : velocity}
          {...sharedConfig}
        >
          {text}&nbsp;
        </VelocityText>
      )),
    [texts, className, velocity, sharedConfig]
  );

  return <section>{textElements}</section>;
};

export default ScrollVelocity;

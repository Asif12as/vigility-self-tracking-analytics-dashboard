import { useEffect, useRef } from "react";
import * as echarts from "echarts";

export function useECharts({ option, onClick }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const instance = echarts.init(ref.current, null, { renderer: "canvas" });

    const resize = () => instance.resize();
    window.addEventListener("resize", resize);

    if (onClick) {
      instance.on("click", onClick);
    }

    return () => {
      window.removeEventListener("resize", resize);
      instance.dispose();
    };
  }, [onClick]);

  useEffect(() => {
    if (!ref.current) return;
    const instance = echarts.getInstanceByDom(ref.current);
    if (!instance) return;
    instance.setOption(option, true);
  }, [option]);

  return ref;
}


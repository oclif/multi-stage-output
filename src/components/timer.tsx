import {Text} from 'ink'
import React from 'react'

import {readableTime} from '../utils.js'

// ink draws at most ~30 frames a second, so a 1ms tick only adds renders. 80ms matches the default stage spinner.
const MS_INTERVAL = 80

export function Timer({
  color,
  isStopped,
  unit,
}: {
  readonly color?: string
  readonly isStopped?: boolean
  readonly unit: 'ms' | 's'
}): React.ReactNode {
    const [time, setTime] = React.useState(0);
    const startTime = React.useRef<number>(0);

  React.useEffect(() => {
    startTime.current = Date.now();
  }, []);

  React.useEffect(() => {
    if (isStopped) {
        setTime(Date.now() - startTime.current);
        return () => {};
    }

    const intervalId = setInterval(() => {
        setTime(Date.now() - startTime.current);
    }, unit === 'ms' ? MS_INTERVAL : 1000);
    return () => { clearInterval(intervalId);};
  }, [isStopped, unit]);

  return <Text color={color}>{readableTime(time, unit)}</Text>
}

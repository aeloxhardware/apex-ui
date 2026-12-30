import React, { useEffect, useRef } from 'react';
import { ApexButton } from '@/components/apex-ui';
import { ASSISTANT_FAULT_FINAL_TEXT, ASSISTANT_FAULT_TEXT, MAX_RELOADS, RELOAD_DELAY_MS } from '@/utils/assistantRecovery';
import { ASSISTANT_RETRY_TIP } from '@/utils/assistantTooltips';
import { CustomTooltip } from '../CustomTooltip';
import { AssistantCorner } from './AssistantCorner';
import { useAssistantPanel } from './useAssistantPanel';
import styles from './AssistantMount.module.scss';

/** Au-delà de ce temps sans nouvelle erreur, les essais repartent de zéro, ms. */
const STABLE_MS = 30000;

type Side = 'left' | 'right';

/** L'Assistant branché ; relancé après une erreur (`revived`), il se rouvre et recharge tout seul. */
const Live: React.FC<{ side: Side; revived: boolean; onStable: () => void }> = ({ side, revived, onStable }) => {
  const panel = useAssistantPanel();
  const first = useRef({ toggle: panel.toggle, revived, onStable });
  useEffect(() => {
    if (first.current.revived) first.current.toggle();
    const timer = window.setTimeout(first.current.onStable, STABLE_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return <AssistantCorner panel={panel} side={side} />;
};

/** Ce qui reste à l'écran quand l'Assistant a planté : une sphère rouge dessinée sans rien lui emprunter, et le message. */
const Crashed: React.FC<{ side: Side; onRetry: (() => void) | null }> = ({ side, onRetry }) => (
  <div className={styles.crashed} data-side={side} role="alert">
    <span className={styles.sphere} aria-hidden="true" />
    <p className={styles.text}>{onRetry ? ASSISTANT_FAULT_FINAL_TEXT : ASSISTANT_FAULT_TEXT}</p>
    {onRetry && (
      <CustomTooltip inline placement="above-end" content={ASSISTANT_RETRY_TIP.title} description={ASSISTANT_RETRY_TIP.desc}>
        <ApexButton size="sm" variant="field" onClick={onRetry}>
          Réessayer
        </ApexButton>
      </CustomTooltip>
    )}
  </div>
);

interface BoundaryState {
  down: boolean;
  crashes: number;
  revived: boolean;
}

/**
 * Une erreur dans l'Assistant ne blanchit plus tout Apex (décision de l'utilisateur, 2026-12-28) : elle s'arrête ici, le service
 * est arrêté et l'Assistant remonté, `MAX_RELOADS` fois au plus.
 */
class AssistantBoundary extends React.Component<{ side: Side }, BoundaryState> {
  state: BoundaryState = { down: false, crashes: 0, revived: false };
  private timer: number | undefined;

  static getDerivedStateFromError(): Partial<BoundaryState> {
    return { down: true };
  }

  componentDidCatch(): void {
    const crashes = this.state.crashes + 1;
    this.setState({ crashes });
    void window.apexDesktop?.assistant?.stop();
    if (crashes <= MAX_RELOADS) this.timer = window.setTimeout(this.revive, RELOAD_DELAY_MS);
  }

  componentWillUnmount(): void {
    window.clearTimeout(this.timer);
  }

  private revive = () => this.setState({ down: false, revived: true });
  private settle = () => this.setState({ crashes: 0 });
  private retry = () => this.setState({ down: false, revived: true, crashes: 0 });

  render(): React.ReactNode {
    const { side } = this.props;
    const { down, crashes, revived } = this.state;
    if (down) return <Crashed side={side} onRetry={crashes > MAX_RELOADS ? this.retry : null} />;
    return <Live side={side} revived={revived} onStable={this.settle} />;
  }
}

/** L'Assistant tel que l'application le pose, à l'abri de ses propres erreurs. */
export const AssistantMount: React.FC<{ side?: Side }> = ({ side = 'right' }) => <AssistantBoundary side={side} />;


import './GradientBackground.css';

export function GradientBackground() {
  return (
    <div className="gradient-background" aria-hidden="true">
      <div className="gradient-background__blob gradient-background__blob--purple" />
      <div className="gradient-background__blob gradient-background__blob--coral" />
      <div className="gradient-background__blob gradient-background__blob--peach" />
      <div className="gradient-background__blob gradient-background__blob--yellow" />
      <div className="gradient-background__blob gradient-background__blob--green" />
      <div className="gradient-background__blob gradient-background__blob--turquoise" />
      <div className="gradient-background__blob gradient-background__blob--cream" />
    </div>
  );
}

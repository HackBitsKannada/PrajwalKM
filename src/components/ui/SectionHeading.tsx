import SplitText from "./SplitText";

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  lead?: string;
  center?: boolean;
}

export default function SectionHeading({ id, eyebrow, title, lead, center = false }: SectionHeadingProps) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p data-reveal className="eyebrow">
        {eyebrow}
      </p>
      <SplitText as="h2" id={id} text={title} className="section-title mt-3" />
      {lead && (
        <p data-reveal className={`section-lead mt-4 ${center ? "mx-auto" : ""}`}>
          {lead}
        </p>
      )}
    </div>
  );
}

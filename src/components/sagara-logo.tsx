import Image from "next/image";

type SagaraLogoProps = {
  className: string;
  preload?: boolean;
};

export function SagaraLogo({ className, preload = false }: SagaraLogoProps) {
  return (
    <span className={`sagara-logo-image ${className}`}>
      <Image
        src="/file_0000000040bc92118af14db733d56cd3.png"
        alt=""
        fill
        sizes="(max-width: 680px) 125px, 210px"
        preload={preload}
      />
    </span>
  );
}

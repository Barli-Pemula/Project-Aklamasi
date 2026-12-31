import Image from "next/image";

type SagaraLogoProps = {
  className: string;
  preload?: boolean;
};

export function SagaraLogo({ className, preload = false }: SagaraLogoProps) {
  return (
    <span className={`sagara-logo-image ${className}`}>
      <Image
        src="/file_00000000e5009211b905867c6cf0e98c.png"
        alt=""
        fill
        sizes="(max-width: 680px) 125px, 210px"
        preload={preload}
      />
    </span>
  );
}

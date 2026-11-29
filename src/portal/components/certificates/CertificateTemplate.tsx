import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { Certificate } from '../../types/certificate';

interface CertificateTemplateProps {
  certificate: Certificate;
  id?: string;
  className?: string;
  scale?: number;
}

// Maps internship domains to modern technical skill badges
const getDomainSkillBadges = (domain: string, designation: string): string[] => {
  const norm = (domain + ' ' + designation).toLowerCase();
  if (norm.includes('ai') || norm.includes('ml') || norm.includes('machine learning')) {
    return ['Machine Learning Pipelines', 'Python & Data Modeling', 'Neural Networks', 'Model Deployment'];
  }
  if (norm.includes('full stack') || norm.includes('fsd')) {
    return ['Full Stack Architecture', 'React & TypeScript', 'REST API Engineering', 'Database Systems'];
  }
  if (norm.includes('cloud') || norm.includes('devops')) {
    return ['Cloud Infrastructure', 'CI/CD Automation', 'Containerization (Docker)', 'Security & Reliability'];
  }
  if (norm.includes('mobile')) {
    return ['Cross-Platform Apps', 'State Management', 'Native Integration', 'Mobile UI/UX'];
  }
  if (norm.includes('ui') || norm.includes('ux') || norm.includes('frontend')) {
    return ['Design Systems', 'Responsive Architecture', 'Interactive Prototyping', 'Modern Frontend'];
  }
  if (norm.includes('python') || norm.includes('data')) {
    return ['Data Pipelines', 'Python Engineering', 'Statistical Analysis', 'ETL Systems'];
  }
  return [domain, 'Software Craftsmanship', 'System Engineering', 'Agile Delivery'];
};

export const CertificateTemplate: React.FC<CertificateTemplateProps> = ({
  certificate,
  id = 'cert',
  className = '',
  scale = 1,
}) => {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  const verificationUrl = `www.fusionengine.in/verify`;
  const fullVerificationUrl = certificate.verificationToken
    ? `https://www.fusionengine.in/verify/${encodeURIComponent(certificate.verificationToken)}`
    : `https://www.fusionengine.in/verify?id=${encodeURIComponent(certificate.certificateNumber)}`;

  useEffect(() => {
    QRCode.toDataURL(fullVerificationUrl, {
      width: 250,
      margin: 1,
      color: {
        dark: '#0B1F3A',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => setQrCodeDataUrl(url))
      .catch((err) => console.error('QR code generation error:', err));
  }, [fullVerificationUrl]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const getIndefiniteArticle = (phrase: string): 'a' | 'an' => {
    const trimmed = phrase.trim();
    if (!trimmed) return 'an';
    // Acronyms starting with consonant letters pronounced with a vowel sound (e.g. ML, NLP, SQL, SRE, HR, R&D)
    if (/^(ML|NLP|SQL|SRE|HR|SEO|R&D|LLM|FPGA|RTOS)\b/i.test(trimmed)) return 'an';
    // Words/acronyms starting with U/Eu pronounced with a "yoo" consonant sound (e.g. UI/UX, Unity, User)
    if (/^(UI|UX|U\/X|Unity|User|Unix|Utility|Universal)/i.test(trimmed)) return 'a';
    return /^[aeiou]/i.test(trimmed) ? 'an' : 'a';
  };

  const designationText = certificate.designation || 'AI/ML Engineering Intern';
  const roleArticle = getIndefiniteArticle(designationText);
  const skills = getDomainSkillBadges(certificate.domain, certificate.designation);

  return (
    <div
      id={id}
      style={{
        position: 'relative',
        width: '1123px', // Download-Safe exact A4 landscape @ 96dpi
        height: '794px',
        margin: '0 auto',
        background: '#FFFFFF',
        overflow: 'hidden',
        color: '#0B1F3A',
        transformOrigin: 'top left',
        ...(scale !== 1 ? { transform: `scale(${scale})` } : {}),
      }}
      className={`select-none ${className}`}
    >
      <style>{`
        #${id} * {
          box-sizing: border-box;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          forced-color-adjust: none;
        }
        #${id} .c {
          left: 0;
          width: 1123px;
          text-align: center;
          position: absolute;
        }
        #${id} .fet-abs {
          position: absolute;
        }
      `}</style>

      {/* Outer Border: 2px solid #0B1F3A */}
      <div 
        className="fet-abs"
        style={{ left: '26px', top: '26px', width: '1071px', height: '742px', border: '2px solid #0B1F3A' }} 
      />

      {/* Inner Border: 1px solid #C9A24D */}
      <div 
        className="fet-abs"
        style={{ left: '49px', top: '49px', width: '1025px', height: '696px', border: '1px solid #C9A24D' }} 
      />

      {/* 4 Gold Corner Accents (14mm / 52px) */}
      <div 
        className="fet-abs"
        style={{ left: '38px', top: '38px', width: '52px', height: '52px', borderTop: '3px solid #C9A24D', borderLeft: '3px solid #C9A24D' }} 
      />
      <div 
        className="fet-abs"
        style={{ left: '1033px', top: '38px', width: '52px', height: '52px', borderTop: '3px solid #C9A24D', borderRight: '3px solid #C9A24D' }} 
      />
      <div 
        className="fet-abs"
        style={{ left: '38px', top: '704px', width: '52px', height: '52px', borderBottom: '3px solid #C9A24D', borderLeft: '3px solid #C9A24D' }} 
      />
      <div 
        className="fet-abs"
        style={{ left: '1033px', top: '704px', width: '52px', height: '52px', borderBottom: '3px solid #C9A24D', borderRight: '3px solid #C9A24D' }} 
      />

      {/* Company Logo */}
      <img
        src="/header-logo.png"
        alt="Fusion Engine Technology"
        className="fet-abs"
        style={{ left: '361px', top: '58px', height: '62px', width: '401px', objectFit: 'contain' }}
        onError={(e) => {
          (e.target as HTMLImageElement).src = '/assets/logo.png';
        }}
      />

      {/* Tagline */}
      <div 
        className="c"
        style={{ top: '126px', fontSize: '11px', fontWeight: 600, letterSpacing: '3px', color: '#C9A24D' }}
      >
        INNOVATE &bull; INTEGRATE &bull; ACCELERATE
      </div>

      {/* Top Label */}
      <div 
        className="c"
        style={{ top: '150px', fontSize: '10px', fontWeight: 600, letterSpacing: '3px', color: '#6B7280' }}
      >
        OFFICIAL CREDENTIAL OF ACHIEVEMENT
      </div>

      {/* Registered & Recognized Section */}
      <div 
        className="fet-abs"
        style={{ left: '733px', top: '58px', width: '310px', textAlign: 'right', fontSize: '9px', fontWeight: 700, letterSpacing: '2px', color: '#6B7280' }}
      >
        REGISTERED &amp; RECOGNIZED
      </div>
      <div 
        className="fet-abs"
        style={{ left: '703px', top: '78px', width: '340px', height: '44px', textAlign: 'right' }}
      >
        <img
          src="/assets/duns.png"
          alt="DUNS"
          style={{ display: 'inline-block', height: '42px', width: 'auto', maxWidth: '100px', marginLeft: '16px', verticalAlign: 'top' }}
          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
        />
        <img
          src="/assets/msme.png"
          alt="MSME"
          style={{ display: 'inline-block', height: '42px', width: 'auto', maxWidth: '100px', marginLeft: '16px', verticalAlign: 'top' }}
          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
        />
        <img
          src="/assets/gem-logo.png"
          alt="GeM"
          style={{ display: 'inline-block', height: '42px', width: 'auto', maxWidth: '100px', marginLeft: '16px', verticalAlign: 'top' }}
          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
        />
      </div>

      {/* Title */}
      <div 
        className="c"
        style={{
          top: '180px',
          fontFamily: '"Playfair Display", Georgia, "Times New Roman", serif',
          fontWeight: 700,
          fontSize: '36px',
          lineHeight: '44px',
          color: '#0B1F3A',
        }}
      >
        CERTIFICATE OF INTERNSHIP COMPLETION
      </div>

      {/* Gold Divider Line & Center Diamond */}
      <div 
        className="fet-abs"
        style={{ left: '489px', top: '248px', width: '144px', height: '2px', background: '#C9A24D' }} 
      />
      <div 
        className="fet-abs"
        style={{
          left: '556px',
          top: '245px',
          width: '10px',
          height: '10px',
          background: '#C9A24D',
          border: '3px solid #FFFFFF',
        }} 
      />

      {/* Body Presentation */}
      <div 
        className="c"
        style={{ top: '272px', fontSize: '12px', fontWeight: 600, letterSpacing: '3px', color: '#6B7280' }}
      >
        THIS CREDENTIAL IS PROUDLY PRESENTED TO
      </div>

      {/* Student Name */}
      <div 
        className="c"
        style={{
          top: '294px',
          fontFamily: '"Playfair Display", Georgia, "Times New Roman", serif',
          fontWeight: 700,
          fontSize: '52px',
          lineHeight: '64px',
          color: '#0B1F3A',
        }}
      >
        {certificate.studentName}
      </div>

      {/* College */}
      {certificate.institution && (
        <div 
          className="c"
          style={{ top: '368px', fontSize: '15px', lineHeight: '26px', color: '#0B1F3A' }}
        >
          from <b style={{ fontWeight: 700 }}>{certificate.institution}</b>
        </div>
      )}

      {/* Description */}
      <div 
        className="fet-abs"
        style={{
          left: '160px',
          top: '394px',
          width: '803px',
          textAlign: 'center',
          fontSize: '15px',
          lineHeight: '26px',
          color: '#2A3B55',
        }}
      >
        for successfully completing an intensive internship as {roleArticle}{' '}
        <b style={{ color: '#0B1F3A', fontWeight: 700 }}>{designationText}</b>{' '}
        at <b style={{ color: '#0B1F3A', fontWeight: 700 }}>Fusion Engine Technology</b> from{' '}
        <b style={{ color: '#0B1F3A', fontWeight: 700 }}>{formatDate(certificate.startDate) || '01 June 2026'}</b>{' '}
        to <b style={{ color: '#0B1F3A', fontWeight: 700 }}>{formatDate(certificate.endDate) || '31 August 2026'}</b>.
      </div>

      {/* Skills Label & Pills */}
      <div 
        className="c"
        style={{ top: '476px', fontSize: '10px', fontWeight: 700, letterSpacing: '3px', color: '#C9A24D' }}
      >
        COMPETENCIES &amp; SKILLS VALIDATED
      </div>

      <div 
        className="c"
        style={{ top: '506px', height: '36px', display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}
      >
        {skills.map((s, idx) => (
          <span
            key={idx}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              margin: '0 6px',
              height: '36px', padding: '0 22px 14px', boxSizing: 'border-box',
              border: '1px solid #C9A24D',
              borderRadius: '18px',
              background: '#F3F7FF',
              fontSize: '12px',
              lineHeight: '16px',
              fontWeight: 600,
              color: '#0B1F3A',
              whiteSpace: 'nowrap',
            }}
          >
            {s}
          </span>
        ))}
      </div>

      {/* Footer Top Divider Line */}
      <div 
        className="fet-abs"
        style={{ left: '100px', top: '590px', width: '923px', height: '1px', background: '#C9A24D' }} 
      />

      {/* Footer: QR Code */}
      {qrCodeDataUrl ? (
        <img
          src={qrCodeDataUrl}
          alt="QR"
          className="fet-abs"
          style={{
            left: '100px',
            top: '610px',
            width: '92px',
            height: '92px',
            objectFit: 'contain',
            border: '1px solid #C9A24D',
            padding: '3px',
            background: '#FFFFFF',
          }}
        />
      ) : (
        <div 
          className="fet-abs"
          style={{
            left: '100px',
            top: '610px',
            width: '92px',
            height: '92px',
            border: '1px solid #C9A24D',
            background: '#F9FAFB',
            color: '#6B7280',
            fontSize: '9px',
            fontWeight: 600,
            textAlign: 'center',
            paddingTop: '35px',
          }}
        >
          QR
        </div>
      )}

      {/* Footer: Verification Meta */}
      <div 
        className="fet-abs"
        style={{ left: '210px', top: '616px', fontSize: '11px', lineHeight: '18px', fontWeight: 700, letterSpacing: '1px', color: '#B8892E', whiteSpace: 'nowrap' }}
      >
        OFFICIAL VERIFICATION
      </div>
      <div 
        className="fet-abs"
        style={{ left: '210px', top: '637px', fontSize: '11px', lineHeight: '18px', fontWeight: 700, fontFamily: '"Courier New", monospace', color: '#0B1F3A', whiteSpace: 'nowrap' }}
      >
        ID: {certificate.certificateNumber}
      </div>
      <div 
        className="fet-abs"
        style={{ left: '210px', top: '658px', fontSize: '11px', lineHeight: '18px', color: '#6B7280', whiteSpace: 'nowrap' }}
      >
        Issued: {formatDate(certificate.issueDate) || '02 September 2026'}
      </div>
      <div 
        className="fet-abs"
        style={{ left: '210px', top: '679px', fontSize: '11px', lineHeight: '18px', color: '#1E5EFF', whiteSpace: 'nowrap' }}
      >
        {verificationUrl}
      </div>

      {/* Footer: Center Badge */}
      <img
        src="/cert-medallion.png"
        alt="Seal"
        className="fet-abs"
        style={{ left: '511px', top: '602px', width: '100px', height: '100px', objectFit: 'contain' }}
        onError={(e) => {
          (e.target as HTMLElement).style.display = 'none';
        }}
      />
      <div 
        className="c"
        style={{ top: '710px', fontSize: '9px', fontWeight: 700, letterSpacing: '3px', color: '#C9A24D' }}
      >
        AUTHENTIC CREDENTIAL
      </div>

      {/* Footer: Signature & Signer Info */}
      <img
        src="/signature-prakash.png"
        alt="Signature"
        className="fet-abs"
        style={{ left: '822px', top: '592px', width: '170px', height: '72px', objectFit: 'contain' }}
        onError={(e) => {
          (e.target as HTMLElement).style.display = 'none';
        }}
      />
      <div 
        className="fet-abs"
        style={{ left: '790px', top: '668px', width: '233px', height: '1px', background: '#C9A24D' }} 
      />
      <div 
        className="fet-abs"
        style={{
          left: '790px',
          top: '674px',
          width: '233px',
          textAlign: 'center',
          fontFamily: '"Playfair Display", Georgia, serif',
          fontWeight: 700,
          fontSize: '16px',
          lineHeight: '20px',
          color: '#0B1F3A',
        }}
      >
        Prakash Ramakrishnan
      </div>
      <div 
        className="fet-abs"
        style={{ left: '790px', top: '695px', width: '233px', textAlign: 'center', fontSize: '12px', lineHeight: '16px', fontWeight: 600, color: '#C9A24D' }}
      >
        Founder &amp; Proprietor
      </div>
      <div 
        className="fet-abs"
        style={{ left: '790px', top: '712px', width: '233px', textAlign: 'center', fontSize: '11px', lineHeight: '16px', color: '#6B7280' }}
      >
        Fusion Engine Technology
      </div>
    </div>
  );
};

import React from 'react';
import { X, Printer, Download, FileText } from 'lucide-react';
import { Employee } from '../types';
import { formatDate } from '../utils/helpers';

interface CVPrintModalProps {
  employee: Employee;
  onClose: () => void;
}

export const CVPrintModal: React.FC<CVPrintModalProps> = ({ employee, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  const handleExportWord = () => {
    const familySelf = employee.family?.filter(f => !f.side || f.side === 'Bản thân') || [];
    const familySpouse = employee.family?.filter(f => f.side === 'Vợ/Chồng') || [];

    const workHistoryHtml = (employee.workHistory && employee.workHistory.length > 0
      ? employee.workHistory.map(wh => `
        <tr>
          <td style="border:1px solid #000; padding:4px; font-weight:bold; text-align:center;">${wh.fromMonthYear} - ${wh.toMonthYear}</td>
          <td style="border:1px solid #000; padding:4px;">${wh.position} tại ${wh.organization}</td>
        </tr>
      `).join('')
      : `
        <tr>
          <td style="border:1px solid #000; padding:4px; font-weight:bold; text-align:center;">01/2015 - Nay</td>
          <td style="border:1px solid #000; padding:4px;">${employee.work.position} tại ${employee.work.departmentName}</td>
        </tr>
      `
    );

    const familyTableRows = (members: typeof employee.family) => {
      if (!members || members.length === 0) {
        return `<tr><td colspan="4" style="border:1px solid #000; padding:4px; text-align:center; font-style:italic;">Không có thông tin ghi nhận</td></tr>`;
      }
      return members.map(f => `
        <tr>
          <td style="border:1px solid #000; padding:4px; font-weight:bold; text-align:center;">${f.relationship}</td>
          <td style="border:1px solid #000; padding:4px; font-weight:bold;">${f.fullName}</td>
          <td style="border:1px solid #000; padding:4px; text-align:center;">${f.birthYear || ''}</td>
          <td style="border:1px solid #000; padding:4px;">${f.occupation || ''} - ${f.workplace || ''} (${f.address || ''})</td>
        </tr>
      `).join('');
    };

    const salaryHistoryHtml = (employee.salaryHistory && employee.salaryHistory.length > 0
      ? employee.salaryHistory.map(s => `
        <tr>
          <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold;">${formatDate(s.effectiveDate)}</td>
          <td style="border:1px solid #000; padding:4px; text-align:center;">${s.rankName} (Bậc ${s.grade})</td>
          <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold;">${s.coefficient}</td>
          <td style="border:1px solid #000; padding:4px;">${s.decisionNo || ''} - ${s.reason || ''}</td>
        </tr>
      `).join('')
      : `
        <tr>
          <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold;">${formatDate(employee.work.lastSalaryRaiseDate)}</td>
          <td style="border:1px solid #000; padding:4px; text-align:center;">${employee.work.civilServantRank} (Bậc ${employee.work.salaryGrade})</td>
          <td style="border:1px solid #000; padding:4px; text-align:center; font-weight:bold;">${employee.work.salaryCoefficient}</td>
          <td style="border:1px solid #000; padding:4px;">Nâng lương định kỳ theo quy định</td>
        </tr>
      `
    );

    const docHtml = `
      <html xmlns:o='urn:schemas-microsoft-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Sơ yếu lý lịch Mẫu 2C-BNV - ${employee.fullName}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 20mm 15mm 20mm 25mm;
          }
          body {
            font-family: 'Times New Roman', serif;
            font-size: 12pt;
            line-height: 1.35;
            color: #000000;
          }
          table {
            border-collapse: collapse;
            width: 100%;
            margin-top: 4px;
            margin-bottom: 6px;
          }
          th, td {
            font-size: 11pt;
          }
          .bold { font-weight: bold; }
          .uppercase { text-transform: uppercase; }
          .italic { font-style: italic; }
          .center { text-align: center; }
          .right { text-align: right; }
          .section-title { font-weight: bold; font-size: 12pt; margin-top: 10px; margin-bottom: 4px; }
        </style>
      </head>
      <body>
        <!-- Header -->
        <table style="width:100%; border:none; margin-bottom:15px;">
          <tr>
            <td style="border:none; text-align:left; vertical-align:top; width:65%;">
              <div style="font-weight:bold; font-size:10pt;" class="uppercase">${employee.work.managingAgency || 'ỦY BAN MẶT TRẬN TỔ QUỐC VIỆT NAM TỈNH ĐIỆN BIÊN'}</div>
              <div style="font-size:10pt;">Đơn vị sử dụng CBCC: <b>${employee.work.departmentName}</b></div>
              <div style="font-size:10pt;">Mã số CBCC: <b>${employee.code}</b></div>
            </td>
            <td style="border:none; text-align:right; vertical-align:top; width:35%;">
              <div style="font-weight:bold; font-size:11pt;">Mẫu 2C-BNV/2008</div>
              <div style="font-size:9pt;" class="italic">Ban hành kèm theo QĐ số 06/2008/QĐ-BNV</div>
            </td>
          </tr>
        </table>

        <!-- Title -->
        <div style="text-align:center; font-weight:bold; font-size:15pt; margin-bottom:15px;" class="uppercase">
          SƠ YẾU LÝ LỊCH CÁN BỘ, CÔNG CHỨC
        </div>

        <!-- Personal info with photo -->
        <table style="width:100%; border:none; margin-bottom:10px;">
          <tr>
            <td style="border:1px solid #000; width:110px; height:140px; text-align:center; vertical-align:middle;">
              ${employee.avatarUrl ? `<img src="${employee.avatarUrl}" width="100" height="130" style="object-fit:cover;" />` : '<span style="font-size:9pt; color:#666;">Ảnh 3x4</span>'}
            </td>
            <td style="border:none; padding-left:15px; vertical-align:top;">
              <p style="margin:2px 0;">1) Họ và tên khai sinh (in hoa): <b class="uppercase">${employee.fullName}</b></p>
              <p style="margin:2px 0;">2) Tên gọi khác: <b>${employee.aliasName || 'Không'}</b></p>
              <p style="margin:2px 0;">3) Ngày, tháng, năm sinh: <b>${formatDate(employee.dob)}</b> &nbsp;&nbsp;&nbsp;&nbsp; Nam, Nữ: <b>${employee.gender}</b></p>
              <p style="margin:2px 0;">4) Nơi sinh: ${employee.placeOfBirth || 'Tỉnh Điện Biên'}</p>
              <p style="margin:2px 0;">5) Quê quán: ${employee.nativePlace || 'Tỉnh Điện Biên'}</p>
            </td>
          </tr>
        </table>

        <p style="margin:3px 0;">6) Dân tộc: <b>${employee.ethnicity}</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 7) Tôn giáo: <b>${employee.religion}</b></p>
        <p style="margin:3px 0;">8) Nơi đăng ký hộ khẩu thường trú: <b>${employee.contact.permanentAddress}</b></p>
        <p style="margin:3px 0;">9) Nơi ở hiện nay: <b>${employee.contact.currentAddress}</b></p>
        <p style="margin:3px 0;">10) Nghề nghiệp khi được tuyển dụng: ${employee.work.recruitmentType || 'Cán bộ công chức'}</p>
        <p style="margin:3px 0;">11) Ngày tuyển dụng: <b>${formatDate(employee.work.recruitmentDate)}</b> &nbsp;— Cơ quan tuyển dụng: <b>${employee.work.recruitmentAgency || 'Ủy ban MTTQ Việt Nam tỉnh Điện Biên'}</b></p>
        <p style="margin:3px 0;">12) Chức vụ (chức danh) hiện tại: <b>${employee.work.position}</b>; Đơn vị công tác: <b>${employee.work.departmentName}</b></p>
        <p style="margin:3px 0;">13) Công việc chính được giao: ${employee.work.primaryDuties || 'Tham mưu, tổng hợp công tác chuyên môn'}</p>
        <p style="margin:3px 0;">14) Ngạch công chức (viên chức): <b>${employee.work.civilServantRank}</b>; Mã ngạch: <b>${employee.work.rankCode}</b></p>
        <p style="margin:3px 0; padding:4px; background-color:#f9f9f9; border:1px solid #ddd;">
          Bậc lương: <b>${employee.work.salaryGrade}</b> — Hệ số: <b>${employee.work.salaryCoefficient}</b> — Ngày hưởng: ${formatDate(employee.work.lastSalaryRaiseDate)} — Phụ cấp chức vụ: <b>${employee.work.positionAllowance || 0}</b> — Phụ cấp khác: <b>${employee.work.otherAllowance || 0}</b>
        </p>

        <p style="margin:3px 0;">15) Trình độ giáo dục phổ thông: <b>${employee.education?.generalEducation || '12/12'}</b></p>
        <p style="margin:3px 0;">16) Trình độ chuyên môn cao nhất: <b>${employee.education?.highestQualification}</b> (Chuyên ngành: <b>${employee.education?.major}</b>) — Cơ sở đào tạo: ${employee.education?.institution} (${employee.education?.learningMode || 'Chính quy'})</p>
        <p style="margin:3px 0;">17) Lý luận chính trị: <b>${employee.education?.politicalTheory || 'Trung cấp'}</b> &nbsp;&nbsp;&nbsp;&nbsp; Quản lý nhà nước: <b>${employee.education?.stateManagement || 'Chuyên viên'}</b></p>
        <p style="margin:3px 0;">18) Ngoại ngữ: <b>${employee.education?.foreignLanguage || 'Tiếng Anh B1'}</b> &nbsp;&nbsp;&nbsp;&nbsp; Tin học: <b>${employee.education?.computingSkill || 'Ứng dụng CNTT cơ bản'}</b></p>

        <p style="margin:3px 0;">19) Ngày kết nạp Đảng CSVN: <b>${formatDate(employee.party?.partyJoinDate)}</b>; Ngày chính thức: ${formatDate(employee.party?.partyOfficialDate)} — Chức vụ Đảng: <b>${employee.party?.partyPosition || 'Đảng viên'}</b></p>
        <p style="margin:3px 0;">20) Số thẻ Đảng viên: <b>${employee.party?.partyCardNo || '—'}</b>; Chi bộ sinh hoạt: <b>${employee.party?.partyCell || 'Chi bộ cơ quan'}</b></p>
        <p style="margin:3px 0;">21) Ngày nhập ngũ: ${formatDate(employee.party?.militaryJoinDate)}; Ngày xuất ngũ: ${formatDate(employee.party?.militaryDischargeDate)} — Quân hàm cao nhất: <b>${employee.party?.highestMilitaryRank || 'Không'}</b></p>

        <p style="margin:3px 0;">22) Danh hiệu được phong tặng cao nhất: <b>${employee.party?.highestTitle || 'Không'}</b></p>
        <p style="margin:3px 0;">23) Sở trường công tác: <b>${employee.party?.workStrengths || 'Nghiên cứu văn bản, tổng hợp báo cáo'}</b></p>
        <p style="margin:3px 0;">24) Khen thưởng: ${employee.rewards && employee.rewards.length > 0 ? employee.rewards.map(r => `${r.rewardForm} (${r.year})`).join(', ') : 'Bằng khen của Chủ tịch UBND Tỉnh'} — Kỷ luật: ${employee.disciplines && employee.disciplines.length > 0 ? employee.disciplines.map(d => `${d.form} (${d.decisionDate})`).join(', ') : 'Không'}</p>

        <p style="margin:3px 0;">25) Tình trạng sức khỏe: <b>${employee.health?.healthStatus || 'Tốt'}</b> (Cao: ${employee.health?.heightCm || 168}cm, Cân: ${employee.health?.weightKg || 62}kg, Nhóm máu: ${employee.health?.bloodType || 'A'}) — Số sổ BHXH: <b>${employee.health?.socialInsuranceNo || '11019710001'}</b></p>
        <p style="margin:3px 0;">Là thương binh hạng / Con gia đình chính sách: <b>${employee.health?.policyCategory || 'Không'}</b></p>
        <p style="margin:3px 0;">26) Số CCCD / CMND: <b>${employee.idCardNo}</b> — Ngày cấp: ${formatDate(employee.idCardIssueDate)} — Nơi cấp: ${employee.idCardIssuePlace}</p>

        <!-- Section 27 -->
        <div class="section-title">27) TÓM TẮT QUÁ TRÌNH CÔNG TÁC</div>
        <table>
          <thead>
            <tr style="background-color:#f0f0f0;">
              <th style="border:1px solid #000; padding:5px; width:30%;">Từ tháng, năm đến tháng, năm</th>
              <th style="border:1px solid #000; padding:5px; width:70%;">Chức danh, chức vụ, đơn vị công tác (đảng, chính quyền, đoàn thể)</th>
            </tr>
          </thead>
          <tbody>
            ${workHistoryHtml}
          </tbody>
        </table>

        <!-- Section 28 -->
        <div class="section-title">28) QUAN HỆ GIA ĐÌNH</div>
        <p style="margin:2px 0; font-weight:bold; font-style:italic;">a) Về bản thân (Bố, Mẹ, Vợ/Chồng, Con, Anh chị em ruột):</p>
        <table>
          <thead>
            <tr style="background-color:#f0f0f0;">
              <th style="border:1px solid #000; padding:4px; width:15%;">Mối quan hệ</th>
              <th style="border:1px solid #000; padding:4px; width:25%;">Họ và tên</th>
              <th style="border:1px solid #000; padding:4px; width:12%;">Năm sinh</th>
              <th style="border:1px solid #000; padding:4px; width:48%;">Quê quán, nghề nghiệp, chức danh, đơn vị công tác, nơi ở</th>
            </tr>
          </thead>
          <tbody>
            ${familyTableRows(familySelf)}
          </tbody>
        </table>

        <p style="margin:6px 0 2px 0; font-weight:bold; font-style:italic;">b) Về bên vợ hoặc chồng (Bố, Mẹ, Anh chị em ruột bên vợ/chồng):</p>
        <table>
          <thead>
            <tr style="background-color:#f0f0f0;">
              <th style="border:1px solid #000; padding:4px; width:15%;">Mối quan hệ</th>
              <th style="border:1px solid #000; padding:4px; width:25%;">Họ và tên</th>
              <th style="border:1px solid #000; padding:4px; width:12%;">Năm sinh</th>
              <th style="border:1px solid #000; padding:4px; width:48%;">Quê quán, nghề nghiệp, chức danh, đơn vị công tác, nơi ở</th>
            </tr>
          </thead>
          <tbody>
            ${familyTableRows(familySpouse)}
          </tbody>
        </table>

        <!-- Section 29 -->
        <div class="section-title">29) QUÁ TRÌNH LƯƠNG BẢN THÂN</div>
        <table>
          <thead>
            <tr style="background-color:#f0f0f0;">
              <th style="border:1px solid #000; padding:4px; width:20%;">Tháng/Năm</th>
              <th style="border:1px solid #000; padding:4px; width:25%;">Ngạch / Bậc</th>
              <th style="border:1px solid #000; padding:4px; width:15%;">Hệ số lương</th>
              <th style="border:1px solid #000; padding:4px; width:40%;">Số quyết định / Lý do</th>
            </tr>
          </thead>
          <tbody>
            ${salaryHistoryHtml}
          </tbody>
        </table>

        <!-- Section 30 -->
        <div class="section-title">30) NHẬN XÉT, ĐÁNH GIÁ CỦA CƠ QUAN, ĐƠN VỊ QUẢN LÝ VÀ SỬ DỤNG CÁN BỘ, CÔNG CHỨC</div>
        <div style="border:1px solid #666; padding:8px; min-height:60px; font-style:italic; background-color:#fafafa;">
          ${employee.agencyEvaluation || 'Bản thân luôn chấp hành tốt chủ trương, đường lối của Đảng, chính sách pháp luật của Nhà nước; có tinh thần trách nhiệm cao trong công việc, hoàn thành tốt nhiệm vụ được giao.'}
        </div>

        <!-- Signatures -->
        <table style="width:100%; border:none; margin-top:30px;">
          <tr>
            <td style="border:none; text-align:center; vertical-align:top; width:50%;">
              <div style="font-weight:bold;">Người khai ký tên</div>
              <div style="font-size:10pt;" class="italic">(Ký, ghi rõ họ tên)</div>
              <div style="height:60px;"></div>
              <div style="font-weight:bold;" class="uppercase">${employee.fullName}</div>
            </td>
            <td style="border:none; text-align:center; vertical-align:top; width:50%;">
              <div class="italic" style="font-size:10pt;">Điện Biên, ngày ..... tháng ..... năm 2026</div>
              <div style="font-weight:bold;" class="uppercase">TM. BAN THƯỜNG TRỰC UỶ BAN MTTQ TỈNH</div>
              <div style="font-size:10pt;" class="italic">Thủ trưởng cơ quan, đơn vị quản lý CBCC (Ký tên, đóng dấu)</div>
              <div style="height:50px;"></div>
              <div style="font-weight:bold;" class="uppercase">ỦY BAN MTTQ VIỆT NAM TỈNH ĐIỆN BIÊN</div>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SoYeuLyLich_Mau2C_${employee.fullName.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-5 overflow-y-auto">
      <div className="bg-white text-black w-full max-w-4xl rounded-xl shadow-2xl flex flex-col max-h-[95vh] overflow-hidden">
        
        {/* Controls Header (Hidden on print) */}
        <div className="p-3 bg-slate-800 text-white flex items-center justify-between print:hidden shrink-0">
          <div className="font-bold text-xs flex items-center gap-2">
            <Printer className="w-4 h-4 text-amber-400" />
            SƠ YẾU LÝ LỊCH CÁN BỘ, CÔNG CHỨC - MẪU 2C-BNV/2008 (BỘ NỘI VỤ)
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportWord}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5 shadow"
              title="Tải về file Microsoft Word (.doc) tương thích 100%"
            >
              <FileText className="w-3.5 h-3.5" />
              Xuất Word Mẫu 2C
            </button>
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold rounded-lg transition flex items-center gap-1.5 shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              In Lý lịch (A4)
            </button>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper A4 Container */}
        <div className="p-8 overflow-y-auto font-times tracking-normal text-[12px] leading-relaxed space-y-3.5 print:p-0 print:overflow-visible text-slate-900">
          
          {/* Form Header */}
          <div className="flex justify-between items-start border-b-2 border-black pb-3">
            <div>
              <div className="font-bold text-[11px] uppercase">
                {employee.work.managingAgency || 'ỦY BAN MẶT TRẬN TỔ QUỐC VIỆT NAM TỈNH ĐIỆN BIÊN'}
              </div>
              <div className="font-semibold text-[11px]">
                Đơn vị sử dụng CBCC: <strong>{employee.work.departmentName}</strong>
              </div>
              <div className="mt-1 text-[11px] font-mono">
                Mã số CBCC: <strong>{employee.code}</strong>
              </div>
            </div>

            <div className="text-right">
              <div className="font-bold text-xs">Mẫu 2C-BNV/2008</div>
              <div className="text-[10px] italic">Ban hành kèm theo Quyết định số 06/2008/QĐ-BNV</div>
            </div>
          </div>

          {/* Title */}
          <div className="text-center py-1">
            <h2 className="text-base font-bold tracking-tight uppercase">SƠ YẾU LÝ LỊCH CÁN BỘ, CÔNG CHỨC</h2>
          </div>

          {/* Avatar and Items 1-5 */}
          <div className="flex gap-5 items-start">
            <div className="w-28 h-36 border-2 border-slate-500 p-1 flex items-center justify-center shrink-0 text-center text-[10px] text-slate-400">
              {employee.avatarUrl ? (
                <img src={employee.avatarUrl} alt={employee.fullName} className="w-full h-full object-cover" />
              ) : (
                <span>Ảnh 3x4</span>
              )}
            </div>

            <div className="flex-1 space-y-1">
              <div>
                1) Họ và tên khai sinh (viết chữ in hoa): <strong className="uppercase text-sm font-bold">{employee.fullName}</strong>
              </div>
              <div>
                2) Tên gọi khác: <strong>{employee.aliasName || 'Không'}</strong>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>3) Ngày, tháng, năm sinh: <strong>{formatDate(employee.dob)}</strong></div>
                <div>Nam, Nữ: <strong>{employee.gender}</strong></div>
              </div>
              <div>4) Nơi sinh: {employee.placeOfBirth || 'TP. Điện Biên Phủ, Tỉnh Điện Biên'}</div>
              <div>5) Quê quán (Nguyên quán): {employee.nativePlace || 'Tỉnh Điện Biên'}</div>
            </div>
          </div>

          {/* Items 6-26 */}
          <div className="space-y-1.5 border-t pt-2 border-slate-300">
            <div className="grid grid-cols-2 gap-2">
              <div>6) Dân tộc: <strong>{employee.ethnicity}</strong></div>
              <div>7) Tôn giáo: <strong>{employee.religion}</strong></div>
            </div>

            <div>8) Nơi đăng ký hộ khẩu thường trú: <strong>{employee.contact.permanentAddress}</strong></div>
            <div>9) Nơi ở hiện nay: <strong>{employee.contact.currentAddress}</strong></div>
            <div>10) Nghề nghiệp khi được tuyển dụng: {employee.work.recruitmentType || 'Cán bộ công chức'}</div>
            <div>
              11) Ngày tuyển dụng: <strong>{formatDate(employee.work.recruitmentDate)}</strong> — Cơ quan tuyển dụng: <strong>{employee.work.recruitmentAgency || 'Ủy ban MTTQ Việt Nam tỉnh Điện Biên'}</strong>
            </div>
            <div>
              12) Chức vụ (chức danh) hiện tại: <strong className="text-sky-900">{employee.work.position}</strong>; Đơn vị công tác: <strong>{employee.work.departmentName}</strong>
            </div>
            <div>
              13) Công việc chính được giao: {employee.work.primaryDuties || 'Tham mưu, tổng hợp công tác chuyên môn'}
            </div>
            <div>
              14) Ngạch công chức (viên chức): <strong>{employee.work.civilServantRank}</strong>; Mã ngạch: <strong>{employee.work.rankCode}</strong>
            </div>
            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1.5 rounded border border-slate-200">
              <div>Bậc lương: <strong>{employee.work.salaryGrade}</strong> — Hệ số: <strong className="text-teal-800">{employee.work.salaryCoefficient}</strong> — Ngày hưởng: {formatDate(employee.work.lastSalaryRaiseDate)}</div>
              <div>Phụ cấp chức vụ: <strong>{employee.work.positionAllowance || 0}</strong> — Phụ cấp khác: <strong>{employee.work.otherAllowance || 0}</strong></div>
            </div>

            <div>15) Trình độ giáo dục phổ thông: <strong>{employee.education?.generalEducation || '12/12'}</strong></div>
            <div>
              16) Trình độ chuyên môn cao nhất: <strong>{employee.education?.highestQualification}</strong> (Chuyên ngành: <strong>{employee.education?.major}</strong>) — Cơ sở đào tạo: {employee.education?.institution} ({employee.education?.learningMode || 'Chính quy'})
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>17) Lý luận chính trị: <strong>{employee.education?.politicalTheory || 'Trung cấp'}</strong></div>
              <div>Quản lý nhà nước: <strong>{employee.education?.stateManagement || 'Chuyên viên'}</strong></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>18) Ngoại ngữ: <strong>{employee.education?.foreignLanguage || 'Tiếng Anh B1'}</strong></div>
              <div>Tin học: <strong>{employee.education?.computingSkill || 'Ứng dụng CNTT cơ bản'}</strong></div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>19) Ngày kết nạp Đảng CSVN: <strong>{formatDate(employee.party?.partyJoinDate)}</strong>; Ngày chính thức: {formatDate(employee.party?.partyOfficialDate)}</div>
              <div>Chức vụ Đảng hiện nay: <strong>{employee.party?.partyPosition || 'Đảng viên'}</strong></div>
            </div>

            <div>20) Số thẻ Đảng viên: <strong>{employee.party?.partyCardNo || '—'}</strong>; Chi bộ sinh hoạt: <strong>{employee.party?.partyCell || 'Chi bộ cơ quan'}</strong></div>
            
            <div className="grid grid-cols-2 gap-2">
              <div>21) Ngày nhập ngũ: {formatDate(employee.party?.militaryJoinDate)}; Ngày xuất ngũ: {formatDate(employee.party?.militaryDischargeDate)}</div>
              <div>Quân hàm cao nhất: <strong>{employee.party?.highestMilitaryRank || 'Không'}</strong></div>
            </div>

            <div>22) Danh hiệu được phong tặng cao nhất: <strong>{employee.party?.highestTitle || 'Không'}</strong></div>
            <div>23) Sở trường công tác: <strong>{employee.party?.workStrengths || 'Nghiên cứu văn bản, tổng hợp báo cáo'}</strong></div>

            <div>
              24) Khen thưởng: {employee.rewards && employee.rewards.length > 0 ? employee.rewards.map(r => `${r.rewardForm} (${r.year})`).join(', ') : 'Bằng khen của Chủ tịch UBND Tỉnh'} — Kỷ luật: {employee.disciplines && employee.disciplines.length > 0 ? employee.disciplines.map(d => `${d.form} (${d.decisionDate})`).join(', ') : 'Không'}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>25) Tình trạng sức khỏe: <strong>{employee.health?.healthStatus || 'Tốt'}</strong> (Cao: {employee.health?.heightCm || 168}cm, Cân: {employee.health?.weightKg || 62}kg, Nhóm máu: {employee.health?.bloodType || 'A'})</div>
              <div>Số sổ BHXH: <strong className="font-mono">{employee.health?.socialInsuranceNo || '11019710001'}</strong></div>
            </div>
            <div>Là thương binh hạng / Con gia đình chính sách: <strong>{employee.health?.policyCategory || 'Không'}</strong></div>

            <div>
              26) Số CCCD / CMND: <strong className="font-mono">{employee.idCardNo}</strong> — Ngày cấp: {formatDate(employee.idCardIssueDate)} — Nơi cấp: {employee.idCardIssuePlace}
            </div>
          </div>

          {/* Item 27: Work History */}
          <div className="space-y-1 pt-2 border-t border-slate-300">
            <div className="font-bold text-[12px]">27) TÓM TẮT QUÁ TRÌNH CÔNG TÁC</div>
            <table className="w-full border-collapse border border-black text-center text-[11px]">
              <thead>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black p-1 w-36">Từ tháng, năm đến tháng, năm</th>
                  <th className="border border-black p-1">Chức danh, chức vụ, đơn vị công tác (đảng, chính quyền, đoàn thể)</th>
                </tr>
              </thead>
              <tbody>
                {employee.workHistory && employee.workHistory.length > 0 ? (
                  employee.workHistory.map((wh) => (
                    <tr key={wh.id}>
                      <td className="border border-black p-1 font-bold">{wh.fromMonthYear} - {wh.toMonthYear}</td>
                      <td className="border border-black p-1 text-left">{wh.position} tại {wh.organization}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="border border-black p-1 font-bold">01/2015 - Nay</td>
                    <td className="border border-black p-1 text-left">{employee.work.position} tại {employee.work.departmentName}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Item 28: Family Relations */}
          <div className="space-y-1.5 pt-2 border-t border-slate-300">
            <div className="font-bold text-[12px]">28) QUAN HỆ GIA ĐÌNH</div>
            
            <div className="text-[11px] font-bold italic text-slate-800">a) Về bản thân (Bố, Mẹ, Vợ/Chồng, Con, Anh chị em ruột):</div>
            <table className="w-full border-collapse border border-black text-center text-[11px]">
              <thead>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black p-1 w-20">Quan hệ</th>
                  <th className="border border-black p-1 w-36">Họ và tên</th>
                  <th className="border border-black p-1 w-16">Năm sinh</th>
                  <th className="border border-black p-1">Quê quán, nghề nghiệp, chức danh, đơn vị công tác, nơi ở</th>
                </tr>
              </thead>
              <tbody>
                {(employee.family?.filter(f => !f.side || f.side === 'Bản thân') || []).length > 0 ? (
                  employee.family!.filter(f => !f.side || f.side === 'Bản thân').map((f) => (
                    <tr key={f.id}>
                      <td className="border border-black p-1 font-bold">{f.relationship}</td>
                      <td className="border border-black p-1 text-left font-semibold">{f.fullName}</td>
                      <td className="border border-black p-1">{f.birthYear}</td>
                      <td className="border border-black p-1 text-left">{f.occupation} - {f.workplace} ({f.address})</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="border border-black p-1 italic text-slate-500" colSpan={4}>Không có ghi nhận</td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="text-[11px] font-bold italic text-slate-800 pt-1">b) Về bên vợ hoặc chồng (Bố, Mẹ, Anh chị em ruột bên vợ/chồng):</div>
            <table className="w-full border-collapse border border-black text-center text-[11px]">
              <thead>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black p-1 w-20">Quan hệ</th>
                  <th className="border border-black p-1 w-36">Họ và tên</th>
                  <th className="border border-black p-1 w-16">Năm sinh</th>
                  <th className="border border-black p-1">Quê quán, nghề nghiệp, chức danh, đơn vị công tác, nơi ở</th>
                </tr>
              </thead>
              <tbody>
                {(employee.family?.filter(f => f.side === 'Vợ/Chồng') || []).length > 0 ? (
                  employee.family!.filter(f => f.side === 'Vợ/Chồng').map((f) => (
                    <tr key={f.id}>
                      <td className="border border-black p-1 font-bold">{f.relationship}</td>
                      <td className="border border-black p-1 text-left font-semibold">{f.fullName}</td>
                      <td className="border border-black p-1">{f.birthYear}</td>
                      <td className="border border-black p-1 text-left">{f.occupation} - {f.workplace} ({f.address})</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="border border-black p-1 italic text-slate-500" colSpan={4}>Không có ghi nhận</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Item 29: Salary History */}
          <div className="space-y-1 pt-2 border-t border-slate-300">
            <div className="font-bold text-[12px]">29) QUÁ TRÌNH LƯƠNG BẢN THÂN</div>
            <table className="w-full border-collapse border border-black text-center text-[11px]">
              <thead>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-black p-1 w-28">Tháng/Năm</th>
                  <th className="border border-black p-1">Ngạch / Bậc</th>
                  <th className="border border-black p-1 w-24">Hệ số lương</th>
                  <th className="border border-black p-1">Số quyết định / Lý do</th>
                </tr>
              </thead>
              <tbody>
                {employee.salaryHistory && employee.salaryHistory.length > 0 ? (
                  employee.salaryHistory.map((s) => (
                    <tr key={s.id}>
                      <td className="border border-black p-1 font-bold">{formatDate(s.effectiveDate)}</td>
                      <td className="border border-black p-1">{s.rankName} (Bậc {s.grade})</td>
                      <td className="border border-black p-1 font-bold text-teal-800">{s.coefficient}</td>
                      <td className="border border-black p-1 text-left">{s.decisionNo} - {s.reason}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="border border-black p-1 font-bold">{formatDate(employee.work.lastSalaryRaiseDate)}</td>
                    <td className="border border-black p-1">{employee.work.civilServantRank} (Bậc {employee.work.salaryGrade})</td>
                    <td className="border border-black p-1 font-bold">{employee.work.salaryCoefficient}</td>
                    <td className="border border-black p-1 text-left">Nâng lương thường xuyên theo định kỳ</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Item 30: Agency Evaluation */}
          <div className="space-y-1 pt-2 border-t border-slate-300">
            <div className="font-bold text-[12px]">30) NHẬN XÉT, ĐÁNH GIÁ CỦA CƠ QUAN, ĐƠN VỊ QUẢN LÝ VÀ SỬ DỤNG CÁN BỘ, CÔNG CHỨC</div>
            <div className="p-2 border border-slate-400 italic bg-slate-50/50 min-h-[50px]">
              {employee.agencyEvaluation || 'Bản thân luôn chấp hành tốt chủ trương, chính sách của Đảng, pháp luật của Nhà nước; có tinh thần trách nhiệm cao trong công việc, hoàn thành tốt và xuất sắc nhiệm vụ được giao.'}
            </div>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-2 text-center pt-6 gap-4 page-break-inside-avoid">
            <div>
              <div className="font-bold">Người khai ký tên</div>
              <div className="text-[11px] italic mb-14">(Ký, ghi rõ họ tên)</div>
              <div className="font-bold uppercase text-sm">{employee.fullName}</div>
            </div>

            <div>
              <div className="italic text-[11px]">Điện Biên, ngày ..... tháng ..... năm 2026</div>
              <div className="font-bold">TM. BAN THƯỜNG TRỰC UỶ BAN MTTQ TỈNH</div>
              <div className="text-[11px] italic mb-14">Thủ trưởng cơ quan, đơn vị quản lý CBCC (Ký tên, đóng dấu)</div>
              <div className="font-bold uppercase text-xs">ỦY BAN MTTQ VIỆT NAM TỈNH ĐIỆN BIÊN</div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

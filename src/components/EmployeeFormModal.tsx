import React, { useState } from 'react';
import { X, User, Briefcase, Flag, GraduationCap, AlertCircle, Save, HeartPulse, FileText, Plus, Trash2, History, TrendingUp, Upload, Camera, Image, RotateCcw, Users } from 'lucide-react';
import { Employee, Department, WorkHistoryItem, SalaryHistoryItem, FamilyMember } from '../types';

interface EmployeeFormModalProps {
  employee?: Employee | null;
  departments: Department[];
  onClose: () => void;
  onSave: (data: Partial<Employee>) => void;
  existingEmployees: Employee[];
}

export const EmployeeFormModal: React.FC<EmployeeFormModalProps> = ({
  employee,
  departments,
  onClose,
  onSave,
  existingEmployees
}) => {
  const isEdit = !!employee;

  // I. Personal Identification
  const [code, setCode] = useState(employee?.code || `CB-${String(Math.floor(Math.random()*900)+100)}`);
  const [fullName, setFullName] = useState(employee?.fullName || '');
  const [aliasName, setAliasName] = useState(employee?.aliasName || '');
  const [dob, setDob] = useState(employee?.dob || '1985-01-01');
  const [gender, setGender] = useState<any>(employee?.gender || 'Nam');
  const [placeOfBirth, setPlaceOfBirth] = useState(employee?.placeOfBirth || 'TP. Điện Biên Phủ, Tỉnh Điện Biên');
  const [nativePlace, setNativePlace] = useState(employee?.nativePlace || 'Tỉnh Điện Biên');
  const [ethnicity, setEthnicity] = useState(employee?.ethnicity || 'Kinh');
  const [religion, setReligion] = useState(employee?.religion || 'Không');
  const [idCardNo, setIdCardNo] = useState(employee?.idCardNo || '');
  const [idCardIssueDate, setIdCardIssueDate] = useState(employee?.idCardIssueDate || '2021-01-01');
  const [idCardIssuePlace, setIdCardIssuePlace] = useState(employee?.idCardIssuePlace || 'Cục Cảnh sát QLHC về trật tự xã hội');
  const [socialInsuranceNo, setSocialInsuranceNo] = useState(employee?.health?.socialInsuranceNo || '');
  const [avatarUrl, setAvatarUrl] = useState(
    employee?.avatarUrl ||
      `https://images.unsplash.com/photo-${employee?.gender === 'Nữ' ? '1573496359142-b8d87734a5a2' : '1507003211169-0a1dd7228f2d'}?w=300`
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Dung lượng ảnh tải lên tối đa là 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAvatarUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // II. Contact & Address
  const [phone, setPhone] = useState(employee?.contact?.phone || '');
  const [workEmail, setWorkEmail] = useState(employee?.contact?.workEmail || '');
  const [permanentAddress, setPermanentAddress] = useState(employee?.contact?.permanentAddress || 'TP. Điện Biên Phủ, Tỉnh Điện Biên');
  const [currentAddress, setCurrentAddress] = useState(employee?.contact?.currentAddress || 'TP. Điện Biên Phủ, Tỉnh Điện Biên');

  // III. Recruitment, Work & Salary (Form 2C items 10-14)
  const [departmentId, setDepartmentId] = useState(employee?.work?.departmentId || (departments[0]?.id || 'DEPT-01'));
  const [managingAgency, setManagingAgency] = useState(employee?.work?.managingAgency || 'Ủy ban Mặt trận Tổ quốc Việt Nam tỉnh Điện Biên');
  const [position, setPosition] = useState(employee?.work?.position || 'Chuyên viên');
  const [primaryDuties, setPrimaryDuties] = useState(employee?.work?.primaryDuties || 'Tham mưu, tổng hợp công tác Mặt trận');
  const [employmentType, setEmploymentType] = useState<any>(employee?.work?.employmentType || 'Biên chế');
  const [civilServantRank, setCivilServantRank] = useState(employee?.work?.civilServantRank || 'Chuyên viên');
  const [rankCode, setRankCode] = useState(employee?.work?.rankCode || '01.003');
  const [salaryGrade, setSalaryGrade] = useState(employee?.work?.salaryGrade || 1);
  const [salaryCoefficient, setSalaryCoefficient] = useState(employee?.work?.salaryCoefficient || 2.34);
  const [positionAllowance, setPositionAllowance] = useState(employee?.work?.positionAllowance || 0);
  const [otherAllowance, setOtherAllowance] = useState(employee?.work?.otherAllowance || 0);
  const [lastSalaryRaiseDate, setLastSalaryRaiseDate] = useState(employee?.work?.lastSalaryRaiseDate || '2024-01-01');
  
  const [recruitmentType, setRecruitmentType] = useState(employee?.work?.recruitmentType || 'Cán bộ công chức');
  const [recruitmentDate, setRecruitmentDate] = useState(employee?.work?.recruitmentDate || '2015-01-01');
  const [recruitmentAgency, setRecruitmentAgency] = useState(employee?.work?.recruitmentAgency || 'Ủy ban MTTQ Việt Nam tỉnh Điện Biên');

  // IV. Education & Qualifications (Form 2C items 15-18)
  const [generalEducation, setGeneralEducation] = useState(employee?.education?.generalEducation || '12/12');
  const [highestQualification, setHighestQualification] = useState(employee?.education?.highestQualification || 'Đại học');
  const [major, setMajor] = useState(employee?.education?.major || 'Luật học');
  const [institution, setInstitution] = useState(employee?.education?.institution || 'Học viện Hành chính Quốc gia');
  const [learningMode, setLearningMode] = useState(employee?.education?.learningMode || 'Chính quy');
  const [politicalTheory, setPoliticalTheory] = useState<any>(employee?.education?.politicalTheory || 'Trung cấp');
  const [stateManagement, setStateManagement] = useState(employee?.education?.stateManagement || 'Chuyên viên');
  const [foreignLanguage, setForeignLanguage] = useState(employee?.education?.foreignLanguage || 'Tiếng Anh B1');
  const [computingSkill, setComputingSkill] = useState(employee?.education?.computingSkill || 'Ứng dụng CNTT cơ bản');

  // V. Party, Military & Strengths (Form 2C items 19-23)
  const [partyJoinDate, setPartyJoinDate] = useState(employee?.party?.partyJoinDate || '');
  const [partyOfficialDate, setPartyOfficialDate] = useState(employee?.party?.partyOfficialDate || '');
  const [partyCardNo, setPartyCardNo] = useState(employee?.party?.partyCardNo || '');
  const [partyCell, setPartyCell] = useState(employee?.party?.partyCell || 'Chi bộ cơ quan');
  const [partyPosition, setPartyPosition] = useState(employee?.party?.partyPosition || '');

  const [militaryJoinDate, setMilitaryJoinDate] = useState(employee?.party?.militaryJoinDate || '');
  const [militaryDischargeDate, setMilitaryDischargeDate] = useState(employee?.party?.militaryDischargeDate || '');
  const [highestMilitaryRank, setHighestMilitaryRank] = useState(employee?.party?.highestMilitaryRank || '');
  const [highestTitle, setHighestTitle] = useState(employee?.party?.highestTitle || '');
  const [workStrengths, setWorkStrengths] = useState(employee?.party?.workStrengths || 'Nghiên cứu văn bản, tổng hợp báo cáo');

  // VI. Health, Policy & Agency Evaluation (Form 2C items 25, 30)
  const [healthStatus, setHealthStatus] = useState(employee?.health?.healthStatus || 'Tốt');
  const [bloodType, setBloodType] = useState(employee?.health?.bloodType || 'A');
  const [heightCm, setHeightCm] = useState(employee?.health?.heightCm || 168);
  const [weightKg, setWeightKg] = useState(employee?.health?.weightKg || 62);
  const [policyCategory, setPolicyCategory] = useState(employee?.health?.policyCategory || 'Không');
  const [agencyEvaluation, setAgencyEvaluation] = useState(employee?.agencyEvaluation || 'Gương mẫu, hoàn thành tốt nhiệm vụ được giao, chấp hành nghiêm đường lối của Đảng và chính sách pháp luật của Nhà nước.');

  // VII. Work History (Mục 27 - Tóm tắt quá trình công tác)
  const [workHistory, setWorkHistory] = useState<WorkHistoryItem[]>(
    employee?.workHistory && employee.workHistory.length > 0
      ? employee.workHistory
      : [
          {
            id: 'WH-1',
            fromMonthYear: '01/2015',
            toMonthYear: '12/2020',
            organization: employee?.work?.managingAgency || 'Ủy ban MTTQ Việt Nam tỉnh Điện Biên',
            position: 'Chuyên viên Ban Dân tộc - Tôn giáo',
            jobTitle: 'Chuyên viên',
            location: 'Điện Biên',
            decisionNo: '01/QĐ-UBMTTQ',
            notes: 'Tham mưu công tác chuyên môn'
          },
          {
            id: 'WH-2',
            fromMonthYear: '01/2021',
            toMonthYear: 'Nay',
            organization: employee?.work?.managingAgency || 'Ủy ban MTTQ Việt Nam tỉnh Điện Biên',
            position: employee?.work?.position || 'Trưởng ban Dân tộc - Tôn giáo',
            jobTitle: 'Trưởng ban',
            location: 'Điện Biên',
            decisionNo: '15/QĐ-BTV',
            notes: 'Bổ nhiệm lãnh đạo cấp ban'
          }
        ]
  );

  // VIII. Salary History (Mục 29 - Quá trình lương bản thân)
  const [salaryHistory, setSalaryHistory] = useState<SalaryHistoryItem[]>(
    employee?.salaryHistory && employee.salaryHistory.length > 0
      ? employee.salaryHistory
      : [
          {
            id: 'SH-1',
            effectiveDate: '2021-01-01',
            rankName: employee?.work?.civilServantRank || 'Chuyên viên',
            grade: 1,
            coefficient: 2.34,
            allowance: 0,
            decisionNo: '12/QĐ-MTTQ',
            decisionDate: '2020-12-20',
            reason: 'Tập sự hoàn thành nhận ngạch',
            nextRaiseDate: '2024-01-01'
          },
          {
            id: 'SH-2',
            effectiveDate: employee?.work?.lastSalaryRaiseDate || '2024-01-01',
            rankName: employee?.work?.civilServantRank || 'Chuyên viên',
            grade: employee?.work?.salaryGrade || 2,
            coefficient: employee?.work?.salaryCoefficient || 2.67,
            allowance: employee?.work?.positionAllowance || 0.25,
            decisionNo: '88/QĐ-MTTQ',
            decisionDate: '2023-12-25',
            reason: 'Nâng lương định kỳ 3 năm',
            nextRaiseDate: '2027-01-01'
          }
        ]
  );

  const handleAddWorkHistory = () => {
    setWorkHistory(prev => [
      ...prev,
      {
        id: `WH-${Date.now()}`,
        fromMonthYear: '01/2024',
        toMonthYear: 'Nay',
        organization: 'Ủy ban MTTQ Việt Nam tỉnh Điện Biên',
        position: 'Chuyên viên',
        jobTitle: 'Chuyên viên',
        location: 'Điện Biên',
        decisionNo: '',
        notes: ''
      }
    ]);
  };

  const handleUpdateWorkHistory = (id: string, field: keyof WorkHistoryItem, value: any) => {
    setWorkHistory(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleRemoveWorkHistory = (id: string) => {
    setWorkHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleAddSalaryHistory = () => {
    setSalaryHistory(prev => [
      ...prev,
      {
        id: `SH-${Date.now()}`,
        effectiveDate: new Date().toISOString().split('T')[0],
        rankName: civilServantRank || 'Chuyên viên',
        grade: Number(salaryGrade) || 1,
        coefficient: Number(salaryCoefficient) || 2.34,
        allowance: Number(positionAllowance) || 0,
        decisionNo: 'QĐ-NL/2026',
        decisionDate: new Date().toISOString().split('T')[0],
        reason: 'Nâng lương thường xuyên',
        nextRaiseDate: '2029-01-01'
      }
    ]);
  };

  const handleUpdateSalaryHistory = (id: string, field: keyof SalaryHistoryItem, value: any) => {
    setSalaryHistory(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleRemoveSalaryHistory = (id: string) => {
    setSalaryHistory(prev => prev.filter(item => item.id !== id));
  };

  // IX. Family Relationships (Mục 28 - Quan hệ gia đình)
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(
    employee?.family && employee.family.length > 0
      ? employee.family
      : [
          {
            id: 'FM-1',
            fullName: 'Mùa A Lử',
            relationship: 'Bố đẻ',
            birthYear: 1955,
            occupation: 'Hưu trí / Nông nghiệp',
            workplace: 'Đã nghỉ hưu',
            address: 'TP. Điện Biên Phủ, Tỉnh Điện Biên',
            side: 'Bản thân'
          },
          {
            id: 'FM-2',
            fullName: 'Thào Thị Dợ',
            relationship: 'Mẹ đẻ',
            birthYear: 1958,
            occupation: 'Làm nông',
            workplace: 'Xã Nà Tấu, TP. Điện Biên Phủ',
            address: 'TP. Điện Biên Phủ, Tỉnh Điện Biên',
            side: 'Bản thân'
          },
          {
            id: 'FM-3',
            fullName: 'Giàng Thị Mai',
            relationship: 'Vợ',
            birthYear: 1986,
            occupation: 'Giáo viên mầm non',
            workplace: 'Trường Mầm non Hoa Hồng, TP. Điện Biên Phủ',
            address: 'TP. Điện Biên Phủ, Tỉnh Điện Biên',
            side: 'Bản thân'
          },
          {
            id: 'FM-4',
            fullName: 'Mùa A Tuấn',
            relationship: 'Con trai',
            birthYear: 2012,
            occupation: 'Học sinh',
            workplace: 'Trường THCS Võ Nguyên Giáp',
            address: 'TP. Điện Biên Phủ, Tỉnh Điện Biên',
            side: 'Bản thân'
          },
          {
            id: 'FM-5',
            fullName: 'Giàng A Páo',
            relationship: 'Bố vợ',
            birthYear: 1953,
            occupation: 'Hưu trí',
            workplace: 'Xã Thanh Nưa, Huyện Điện Biên',
            address: 'Huyện Điện Biên, Tỉnh Điện Biên',
            side: 'Vợ/Chồng'
          }
        ]
  );

  const handleAddFamilyMember = (side: 'Bản thân' | 'Vợ/Chồng' = 'Bản thân') => {
    setFamilyMembers(prev => [
      ...prev,
      {
        id: `FM-${Date.now()}`,
        fullName: '',
        relationship: side === 'Bản thân' ? 'Bố/Mẹ/Con' : 'Bố/Mẹ/Anh em bên vợ/chồng',
        birthYear: 1990,
        occupation: 'Cán bộ / Tự do',
        workplace: 'TP. Điện Biên Phủ',
        address: 'Tỉnh Điện Biên',
        side
      }
    ]);
  };

  const handleUpdateFamilyMember = (id: string, field: keyof FamilyMember, value: any) => {
    setFamilyMembers(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleRemoveFamilyMember = (id: string) => {
    setFamilyMembers(prev => prev.filter(item => item.id !== id));
  };

  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: string[] = [];

    if (!fullName.trim()) newErrors.push('Họ và tên khai sinh không được để trống');
    if (!idCardNo.trim()) newErrors.push('Số CCCD/CMND không được để trống');

    // Duplicate CCCD check
    const dupCard = existingEmployees.find(emp => emp.idCardNo === idCardNo.trim() && emp.id !== employee?.id);
    if (dupCard) {
      newErrors.push(`Số CCCD ${idCardNo} đã tồn tại ở hồ sơ cán bộ: ${dupCard.fullName}`);
    }

    // Duplicate Code check
    const dupCode = existingEmployees.find(emp => emp.code === code.trim() && emp.id !== employee?.id);
    if (dupCode) {
      newErrors.push(`Mã cán bộ ${code} đã tồn tại ở hồ sơ khác`);
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    const deptObj = departments.find(d => d.id === departmentId);

    const payload: Partial<Employee> = {
      id: employee?.id,
      code,
      fullName,
      aliasName,
      dob,
      gender,
      ethnicity,
      religion,
      nationality: 'Việt Nam',
      placeOfBirth,
      nativePlace,
      idCardNo,
      idCardIssueDate,
      idCardIssuePlace,
      maritalStatus: employee?.maritalStatus || 'Đã kết hôn',
      avatarUrl: avatarUrl || `https://images.unsplash.com/photo-${gender === 'Nam' ? '1507003211169-0a1dd7228f2d' : '1573496359142-b8d87734a5a2'}?w=300`,
      contact: {
        phone,
        workEmail,
        personalEmail: workEmail,
        permanentAddress,
        currentAddress
      },
      work: {
        departmentId,
        departmentName: deptObj?.name || 'Văn phòng',
        managingAgency,
        position,
        jobTitle: position,
        primaryDuties,
        employmentType,
        civilServantRank,
        rankCode,
        salaryGrade: Number(salaryGrade),
        salaryCoefficient: Number(salaryCoefficient),
        positionAllowance: Number(positionAllowance),
        otherAllowance: Number(otherAllowance),
        lastSalaryRaiseDate,
        nextSalaryRaiseDate: employee?.work?.nextSalaryRaiseDate || '2027-01-01',
        recruitmentType,
        recruitmentDate,
        recruitmentAgency,
        joinAgencyDate: recruitmentDate,
        workStatus: employee?.work?.workStatus || 'Đang công tác'
      },
      party: {
        partyJoinDate,
        partyOfficialDate,
        partyCardNo,
        partyCell,
        partyPosition,
        unionMember: true,
        militaryJoinDate,
        militaryDischargeDate,
        highestMilitaryRank,
        highestTitle,
        workStrengths
      },
      education: {
        generalEducation,
        highestQualification,
        major,
        institution,
        graduationYear: employee?.education?.graduationYear || 2012,
        learningMode,
        degreeClassification: employee?.education?.degreeClassification || 'Khá',
        politicalTheory,
        stateManagement,
        computingSkill,
        foreignLanguage
      },
      health: {
        healthStatus,
        bloodType,
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        policyCategory,
        socialInsuranceNo
      },
      agencyEvaluation,
      workHistory,
      salaryHistory,
      appointments: employee?.appointments || [],
      trainings: employee?.trainings || [],
      rewards: employee?.rewards || [],
      disciplines: employee?.disciplines || [],
      family: familyMembers,
      documents: employee?.documents || []
    };

    onSave(payload);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-blue-900 via-sky-800 to-teal-800 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-base flex items-center gap-2">
              <User className="w-5 h-5 text-amber-300" />
              {isEdit ? `CẬP NHẬT HỒ SƠ MẪU 2C-BNV: ${employee.fullName}` : 'THÊM MỚI HỒ SƠ CBCC THEO MẪU 2C-BNV'}
            </h3>
            <p className="text-[11px] text-sky-200 mt-0.5">Sơ yếu lý lịch Cán bộ, Công chức, Viên chức ban hành theo Quyết định 06/2008/QĐ-BNV</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto flex-1 space-y-6 text-xs text-slate-700 dark:text-slate-200">
          {errors.length > 0 && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl space-y-1">
              <div className="font-bold flex items-center gap-1">
                <AlertCircle className="w-4 h-4" /> Có lỗi nhập liệu:
              </div>
              {errors.map((e, idx) => <div key={idx}>• {e}</div>)}
            </div>
          )}

          {/* Section I: Định danh cá nhân (Mẫu 2C: 1-7, 26) */}
          <div className="space-y-4 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-sm text-sky-900 dark:text-sky-300 border-b pb-1.5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-sky-700 text-white flex items-center justify-center text-xs">I</span>
              THÔNG TIN ĐỊNH DANH CÁ NHÂN & ẢNH CHÂN DÙNG 3x4 (MỤC 1 - 7 & 26)
            </h4>

            {/* Avatar Edit & Upload Box */}
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sky-800 dark:text-sky-300">
                  <Camera className="w-4 h-4" />
                  Ảnh chân dung 3x4 cán bộ (In hồ sơ Mẫu 2C-BNV)
                </span>
                <span className="text-[10px] text-slate-500 font-normal">Hỗ trợ JPG, PNG, WEBP (Tối đa 5MB)</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* 3x4 Image Preview */}
                <div className="relative group shrink-0">
                  <div className="w-28 h-36 rounded-lg border-2 border-sky-600 dark:border-sky-500 overflow-hidden bg-slate-100 dark:bg-slate-800 shadow-md flex items-center justify-center">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center p-2 text-slate-400">
                        <User className="w-10 h-10 mx-auto opacity-50" />
                        <span className="text-[10px] block mt-1">Chưa có ảnh 3x4</span>
                      </div>
                    )}
                  </div>
                  <div className="absolute bottom-1 right-1 bg-sky-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                    3x4 cm
                  </div>
                </div>

                {/* Upload Controls & URL input */}
                <div className="flex-1 space-y-2.5 w-full">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3 py-1.5 bg-sky-700 hover:bg-sky-600 text-white text-xs font-bold rounded-lg cursor-pointer transition flex items-center gap-1.5 shadow">
                      <Upload className="w-3.5 h-3.5" />
                      Tải ảnh từ máy tính
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>

                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('')}
                        className="px-2.5 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-semibold rounded-lg transition flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Xóa ảnh
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      Hoặc dán Đường dẫn (URL) hình ảnh:
                    </label>
                    <input
                      type="text"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="https://example.com/anh-3x4.jpg"
                      className="w-full p-2 text-xs border rounded-lg bg-slate-50 dark:bg-slate-800 font-mono text-slate-700 dark:text-slate-300"
                    />
                  </div>

                  {/* Sample avatar presets */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 block">Chọn ảnh mẫu chuẩn công chức:</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300')}
                        className="px-2 py-1 bg-slate-100 hover:bg-sky-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-[10px] rounded border transition flex items-center gap-1"
                      >
                        <User className="w-3 h-3 text-sky-600" /> Nam (Mẫu 1)
                      </button>
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300')}
                        className="px-2 py-1 bg-slate-100 hover:bg-sky-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-[10px] rounded border transition flex items-center gap-1"
                      >
                        <User className="w-3 h-3 text-sky-600" /> Nam (Mẫu 2)
                      </button>
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300')}
                        className="px-2 py-1 bg-slate-100 hover:bg-pink-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-[10px] rounded border transition flex items-center gap-1"
                      >
                        <User className="w-3 h-3 text-pink-600" /> Nữ (Mẫu 1)
                      </button>
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300')}
                        className="px-2 py-1 bg-slate-100 hover:bg-pink-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-[10px] rounded border transition flex items-center gap-1"
                      >
                        <User className="w-3 h-3 text-pink-600" /> Nữ (Mẫu 2)
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Mã số cán bộ (*)</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">1) Họ và tên khai sinh (*)</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: MÙA A VẢNG"
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-bold uppercase"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">2) Tên gọi khác</label>
                <input
                  type="text"
                  value={aliasName}
                  onChange={(e) => setAliasName(e.target.value)}
                  placeholder="Nếu có"
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">3) Ngày, tháng, năm sinh (*)</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Giới tính (*)</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-semibold"
                >
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">4) Nơi sinh</label>
                <input
                  type="text"
                  value={placeOfBirth}
                  onChange={(e) => setPlaceOfBirth(e.target.value)}
                  placeholder="Xã/Huyện/Tỉnh"
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">5) Quê quán (Nguyên quán)</label>
                <input
                  type="text"
                  value={nativePlace}
                  onChange={(e) => setNativePlace(e.target.value)}
                  placeholder="Xã/Huyện/Tỉnh"
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">6) Dân tộc</label>
                <input
                  type="text"
                  value={ethnicity}
                  onChange={(e) => setEthnicity(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">7) Tôn giáo</label>
                <input
                  type="text"
                  value={religion}
                  onChange={(e) => setReligion(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">26) Số CCCD / CMND (*)</label>
                <input
                  type="text"
                  value={idCardNo}
                  onChange={(e) => setIdCardNo(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Ngày cấp CCCD</label>
                <input
                  type="date"
                  value={idCardIssueDate}
                  onChange={(e) => setIdCardIssueDate(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Nơi cấp CCCD</label>
                <input
                  type="text"
                  value={idCardIssuePlace}
                  onChange={(e) => setIdCardIssuePlace(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Số sổ Bảo hiểm xã hội (BHXH)</label>
                <input
                  type="text"
                  value={socialInsuranceNo}
                  onChange={(e) => setSocialInsuranceNo(e.target.value)}
                  placeholder="Ví dụ: 11019710001"
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section II: Liên hệ & Địa chỉ (Mẫu 2C: 8-9) */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-sm text-sky-900 dark:text-sky-300 border-b pb-1.5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-sky-700 text-white flex items-center justify-center text-xs">II</span>
              LIÊN HỆ & ĐỊA CHỈ THƯỜNG TRÚ (MỤC 8 - 9)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">8) Nơi đăng ký hộ khẩu thường trú</label>
                <input
                  type="text"
                  value={permanentAddress}
                  onChange={(e) => setPermanentAddress(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">9) Nơi ở hiện nay</label>
                <input
                  type="text"
                  value={currentAddress}
                  onChange={(e) => setCurrentAddress(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Số điện thoại liên hệ</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Email công vụ / cá nhân</label>
                <input
                  type="email"
                  value={workEmail}
                  onChange={(e) => setWorkEmail(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section III: Thông tin Tuyển dụng & Lương (Mẫu 2C: 10-14) */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-sm text-sky-900 dark:text-sky-300 border-b pb-1.5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-sky-700 text-white flex items-center justify-center text-xs">III</span>
              TUYỂN DỤNG, CÔNG TÁC & NGẠCH LƯƠNG (MỤC 10 - 14)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold mb-1">Cơ quan quản lý cán bộ</label>
                <input
                  type="text"
                  value={managingAgency}
                  onChange={(e) => setManagingAgency(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Đơn vị sử dụng CBCC (*)</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-bold text-sky-900 dark:text-sky-200"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">12) Chức vụ (chức danh) hiện tại</label>
                <input
                  type="text"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-bold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold mb-1">13) Công việc chính được giao</label>
                <input
                  type="text"
                  value={primaryDuties}
                  onChange={(e) => setPrimaryDuties(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">10) Nghề nghiệp khi tuyển dụng</label>
                <input
                  type="text"
                  value={recruitmentType}
                  onChange={(e) => setRecruitmentType(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">11) Ngày tuyển dụng</label>
                <input
                  type="date"
                  value={recruitmentDate}
                  onChange={(e) => setRecruitmentDate(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Cơ quan tuyển dụng</label>
                <input
                  type="text"
                  value={recruitmentAgency}
                  onChange={(e) => setRecruitmentAgency(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Loại hình biên chế</label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value as any)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-semibold"
                >
                  <option value="Biên chế">Biên chế</option>
                  <option value="Hợp đồng Nghị định 111">Hợp đồng Nghị định 111</option>
                  <option value="Tập sự">Tập sự</option>
                  <option value="Biệt phái">Biệt phái</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">14) Ngạch công chức/viên chức</label>
                <input
                  type="text"
                  value={civilServantRank}
                  onChange={(e) => setCivilServantRank(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Mã ngạch công chức</label>
                <input
                  type="text"
                  value={rankCode}
                  onChange={(e) => setRankCode(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Bậc lương</label>
                <input
                  type="number"
                  value={salaryGrade}
                  onChange={(e) => setSalaryGrade(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Hệ số lương</label>
                <input
                  type="number"
                  step="0.01"
                  value={salaryCoefficient}
                  onChange={(e) => setSalaryCoefficient(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-bold text-teal-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Phụ cấp chức vụ</label>
                <input
                  type="number"
                  step="0.01"
                  value={positionAllowance}
                  onChange={(e) => setPositionAllowance(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Phụ cấp khác</label>
                <input
                  type="number"
                  step="0.01"
                  value={otherAllowance}
                  onChange={(e) => setOtherAllowance(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Ngày hưởng lương hiện tại</label>
                <input
                  type="date"
                  value={lastSalaryRaiseDate}
                  onChange={(e) => setLastSalaryRaiseDate(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section IV: Trình độ & Kỹ năng (Mẫu 2C: 15-18) */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-sm text-sky-900 dark:text-sky-300 border-b pb-1.5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-sky-700 text-white flex items-center justify-center text-xs">IV</span>
              TRÌNH ĐỘ ĐÀO TẠO & KỸ NĂNG (MỤC 15 - 18)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">15) Trình độ phổ thông</label>
                <input
                  type="text"
                  value={generalEducation}
                  onChange={(e) => setGeneralEducation(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">16) Trình độ chuyên môn cao nhất</label>
                <select
                  value={highestQualification}
                  onChange={(e) => setHighestQualification(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-semibold"
                >
                  <option value="Đại học">Đại học</option>
                  <option value="Thạc sĩ">Thạc sĩ</option>
                  <option value="Tiến sĩ">Tiến sĩ</option>
                  <option value="Cao đẳng">Cao đẳng</option>
                  <option value="Trung cấp">Trung cấp</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Chuyên ngành đào tạo</label>
                <input
                  type="text"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Cơ sở đào tạo</label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Hình thức đào tạo</label>
                <select
                  value={learningMode}
                  onChange={(e) => setLearningMode(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                >
                  <option value="Chính quy">Chính quy</option>
                  <option value="Tại chức">Tại chức</option>
                  <option value="Chuyên tu">Chuyên tu</option>

                  <option value="Từ xa">Từ xa</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">17) Lý luận chính trị</label>
                <select
                  value={politicalTheory}
                  onChange={(e) => setPoliticalTheory(e.target.value as any)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-semibold"
                >
                  <option value="Chưa có">Chưa có</option>
                  <option value="Sơ cấp">Sơ cấp</option>
                  <option value="Trung cấp">Trung cấp</option>
                  <option value="Cao cấp">Cao cấp</option>
                  <option value="Cử nhân">Cử nhân</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Quản lý nhà nước</label>
                <input
                  type="text"
                  value={stateManagement}
                  onChange={(e) => setStateManagement(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">18) Trình độ Ngoại ngữ</label>
                <input
                  type="text"
                  value={foreignLanguage}
                  onChange={(e) => setForeignLanguage(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Trình độ Tin học</label>
                <input
                  type="text"
                  value={computingSkill}
                  onChange={(e) => setComputingSkill(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section V: Đảng, Đoàn, Quân ngũ & Sở trường (Mẫu 2C: 19-23) */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-sm text-sky-900 dark:text-sky-300 border-b pb-1.5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-sky-700 text-white flex items-center justify-center text-xs">V</span>
              ĐẢNG, ĐOÀN THỂ, QUÂN NGŨ & SỞ TRƯỜNG (MỤC 19 - 23)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">19) Ngày kết nạp Đảng CSVN</label>
                <input
                  type="date"
                  value={partyJoinDate}
                  onChange={(e) => setPartyJoinDate(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Ngày chính thức</label>
                <input
                  type="date"
                  value={partyOfficialDate}
                  onChange={(e) => setPartyOfficialDate(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">20) Số thẻ Đảng viên</label>
                <input
                  type="text"
                  value={partyCardNo}
                  onChange={(e) => setPartyCardNo(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Chi bộ sinh hoạt</label>
                <input
                  type="text"
                  value={partyCell}
                  onChange={(e) => setPartyCell(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Chức vụ Đảng hiện nay</label>
                <input
                  type="text"
                  value={partyPosition}
                  onChange={(e) => setPartyPosition(e.target.value)}
                  placeholder="Ví dụ: Bí thư chi bộ, Chi ủy viên..."
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">21) Ngày nhập ngũ</label>
                <input
                  type="date"
                  value={militaryJoinDate}
                  onChange={(e) => setMilitaryJoinDate(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Ngày xuất ngũ</label>
                <input
                  type="date"
                  value={militaryDischargeDate}
                  onChange={(e) => setMilitaryDischargeDate(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Quân hàm cao nhất</label>
                <input
                  type="text"
                  value={highestMilitaryRank}
                  onChange={(e) => setHighestMilitaryRank(e.target.value)}
                  placeholder="Thượng úy, Đại úy..."
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">22) Danh hiệu cao nhất</label>
                <input
                  type="text"
                  value={highestTitle}
                  onChange={(e) => setHighestTitle(e.target.value)}
                  placeholder="Anh hùng lao động, Thầy thuốc ưu tú..."
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold mb-1">23) Sở trường công tác</label>
                <input
                  type="text"
                  value={workStrengths}
                  onChange={(e) => setWorkStrengths(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section VI: Sức khỏe, Chính sách & Đánh giá (Mẫu 2C: 25, 30) */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-sm text-sky-900 dark:text-sky-300 border-b pb-1.5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-sky-700 text-white flex items-center justify-center text-xs">VI</span>
              SỨC KHỎE, THƯƠNG BINH & ĐÁNH GIÁ CỦA CƠ QUAN (MỤC 25 & 30)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">25) Sức khỏe hiện tại</label>
                <input
                  type="text"
                  value={healthStatus}
                  onChange={(e) => setHealthStatus(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Nhóm máu</label>
                <select
                  value={bloodType}
                  onChange={(e) => setBloodType(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 font-bold text-rose-600"
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="AB">AB</option>
                  <option value="O">O</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Chiều cao (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">Cân nặng (kg)</label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold mb-1">Thương binh / Con gia đình chính sách</label>
                <input
                  type="text"
                  value={policyCategory}
                  onChange={(e) => setPolicyCategory(e.target.value)}
                  placeholder="Không, Thương binh 4/4, Con liệt sĩ..."
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold mb-1">30) Nhận xét, đánh giá của cơ quan quản lý CBCC</label>
                <textarea
                  rows={2}
                  value={agencyEvaluation}
                  onChange={(e) => setAgencyEvaluation(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section VII: Tóm tắt quá trình công tác (Mục 27 - Mẫu 2C-BNV) */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b pb-2">
              <h4 className="font-bold text-sm text-sky-900 dark:text-sky-300 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-sky-700 text-white flex items-center justify-center text-xs">VII</span>
                27) TÓM TẮT QUÁ TRÌNH CÔNG TÁC (MẪU 2C-BNV)
              </h4>
              <button
                type="button"
                onClick={handleAddWorkHistory}
                className="px-3 py-1.5 bg-sky-700 hover:bg-sky-600 text-white text-xs font-bold rounded-lg transition flex items-center gap-1 shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm giai đoạn công tác
              </button>
            </div>

            {workHistory.length === 0 ? (
              <p className="text-slate-400 text-xs italic py-2">Chưa có giai đoạn công tác nào được thêm. Nhấn "+ Thêm giai đoạn công tác" để nhập thông tin.</p>
            ) : (
              <div className="space-y-3">
                {workHistory.map((wh, idx) => (
                  <div key={wh.id} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-sky-700 dark:text-sky-300">Giai đoạn {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveWorkHistory(wh.id)}
                        className="text-rose-600 hover:text-rose-800 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Xóa giai đoạn"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">Từ tháng/năm</label>
                        <input
                          type="text"
                          value={wh.fromMonthYear}
                          onChange={(e) => handleUpdateWorkHistory(wh.id, 'fromMonthYear', e.target.value)}
                          placeholder="01/2015"
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">Đến tháng/năm</label>
                        <input
                          type="text"
                          value={wh.toMonthYear}
                          onChange={(e) => handleUpdateWorkHistory(wh.id, 'toMonthYear', e.target.value)}
                          placeholder="12/2020 hoặc Nay"
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-semibold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-semibold text-slate-500">Chức danh, chức vụ công tác</label>
                        <input
                          type="text"
                          value={wh.position}
                          onChange={(e) => handleUpdateWorkHistory(wh.id, 'position', e.target.value)}
                          placeholder="Chuyên viên / Trưởng ban..."
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-semibold"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-semibold text-slate-500">Cơ quan, đơn vị công tác</label>
                        <input
                          type="text"
                          value={wh.organization}
                          onChange={(e) => handleUpdateWorkHistory(wh.id, 'organization', e.target.value)}
                          placeholder="Ủy ban MTTQ Việt Nam tỉnh Điện Biên"
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">Số quyết định (nếu có)</label>
                        <input
                          type="text"
                          value={wh.decisionNo || ''}
                          onChange={(e) => handleUpdateWorkHistory(wh.id, 'decisionNo', e.target.value)}
                          placeholder="QĐ-UBMTTQ"
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section VIII: Quá trình hưởng lương bản thân (Mục 29 - Mẫu 2C-BNV) */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b pb-2">
              <h4 className="font-bold text-sm text-sky-900 dark:text-sky-300 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-sky-700 text-white flex items-center justify-center text-xs">VIII</span>
                29) QUÁ TRÌNH HƯỞNG LƯƠNG BẢN THÂN (MẪU 2C-BNV)
              </h4>
              <button
                type="button"
                onClick={handleAddSalaryHistory}
                className="px-3 py-1.5 bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold rounded-lg transition flex items-center gap-1 shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm đợt nâng lương
              </button>
            </div>

            {salaryHistory.length === 0 ? (
              <p className="text-slate-400 text-xs italic py-2">Chưa có quá trình nâng lương nào được thêm. Nhấn "+ Thêm đợt nâng lương" để nhập thông tin.</p>
            ) : (
              <div className="space-y-3">
                {salaryHistory.map((sh, idx) => (
                  <div key={sh.id} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-teal-700 dark:text-teal-300">Đợt nâng lương {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSalaryHistory(sh.id)}
                        className="text-rose-600 hover:text-rose-800 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Xóa đợt nâng lương"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-2 text-xs">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">Ngày hiệu lực</label>
                        <input
                          type="date"
                          value={sh.effectiveDate}
                          onChange={(e) => handleUpdateSalaryHistory(sh.id, 'effectiveDate', e.target.value)}
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-semibold text-slate-500">Ngạch công chức</label>
                        <input
                          type="text"
                          value={sh.rankName}
                          onChange={(e) => handleUpdateSalaryHistory(sh.id, 'rankName', e.target.value)}
                          placeholder="Chuyên viên"
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">Bậc</label>
                        <input
                          type="number"
                          value={sh.grade}
                          onChange={(e) => handleUpdateSalaryHistory(sh.id, 'grade', Number(e.target.value))}
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-bold text-teal-700"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">Hệ số lương</label>
                        <input
                          type="number"
                          step="0.01"
                          value={sh.coefficient}
                          onChange={(e) => handleUpdateSalaryHistory(sh.id, 'coefficient', Number(e.target.value))}
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-bold text-sky-700"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">Số quyết định</label>
                        <input
                          type="text"
                          value={sh.decisionNo}
                          onChange={(e) => handleUpdateSalaryHistory(sh.id, 'decisionNo', e.target.value)}
                          placeholder="QĐ-MTTQ"
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-mono"
                        />
                      </div>

                      <div className="sm:col-span-6">
                        <label className="block text-[10px] font-semibold text-slate-500">Lý do nâng lương / Ghi chú</label>
                        <input
                          type="text"
                          value={sh.reason}
                          onChange={(e) => handleUpdateSalaryHistory(sh.id, 'reason', e.target.value)}
                          placeholder="Nâng lương định kỳ 3 năm..."
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section IX: Quan hệ gia đình (Mục 28 - Mẫu 2C-BNV) */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b pb-2">
              <h4 className="font-bold text-sm text-sky-900 dark:text-sky-300 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-sky-700 text-white flex items-center justify-center text-xs">IX</span>
                28) QUAN HỆ GIA ĐÌNH - THÂN NHÂN (MẪU 2C-BNV)
              </h4>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAddFamilyMember('Bản thân')}
                  className="px-2.5 py-1.5 bg-sky-700 hover:bg-sky-600 text-white text-xs font-bold rounded-lg transition flex items-center gap-1 shadow"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Thân nhân Bên Bản Thân
                </button>
                <button
                  type="button"
                  onClick={() => handleAddFamilyMember('Vợ/Chồng')}
                  className="px-2.5 py-1.5 bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold rounded-lg transition flex items-center gap-1 shadow"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Thân nhân Bên Vợ/Chồng
                </button>
              </div>
            </div>

            {familyMembers.length === 0 ? (
              <p className="text-slate-400 text-xs italic py-2">Chưa có thông tin thân nhân gia đình. Nhấn nút "+ Thân nhân" ở trên để khai báo.</p>
            ) : (
              <div className="space-y-3">
                {familyMembers.map((fm, idx) => (
                  <div key={fm.id} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200">
                          Thân nhân #{idx + 1}:
                        </span>
                        <select
                          value={fm.side || 'Bản thân'}
                          onChange={(e) => handleUpdateFamilyMember(fm.id, 'side', e.target.value)}
                          className="px-2 py-0.5 text-[11px] font-bold rounded bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-300 border border-sky-300"
                        >
                          <option value="Bản thân">a/ Về bên bản thân</option>
                          <option value="Vợ/Chồng">b/ Về bên vợ hoặc chồng</option>
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFamilyMember(fm.id)}
                        className="text-rose-600 hover:text-rose-800 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Xóa thành viên"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-2 text-xs">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">Mối quan hệ</label>
                        <input
                          type="text"
                          value={fm.relationship}
                          onChange={(e) => handleUpdateFamilyMember(fm.id, 'relationship', e.target.value)}
                          placeholder="Bố đẻ / Vợ / Con..."
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-bold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-semibold text-slate-500">Họ và tên thân nhân (*)</label>
                        <input
                          type="text"
                          value={fm.fullName}
                          onChange={(e) => handleUpdateFamilyMember(fm.id, 'fullName', e.target.value)}
                          placeholder="Nguyễn Văn A"
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-bold uppercase text-sky-900 dark:text-sky-300"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">Năm sinh</label>
                        <input
                          type="number"
                          value={fm.birthYear}
                          onChange={(e) => handleUpdateFamilyMember(fm.id, 'birthYear', Number(e.target.value))}
                          placeholder="1980"
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800 font-semibold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-semibold text-slate-500">Nghề nghiệp / Chức danh</label>
                        <input
                          type="text"
                          value={fm.occupation}
                          onChange={(e) => handleUpdateFamilyMember(fm.id, 'occupation', e.target.value)}
                          placeholder="Cán bộ công chức / Học sinh / Nông dân"
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-semibold text-slate-500">Cơ quan, đơn vị công tác / Nơi học tập</label>
                        <input
                          type="text"
                          value={fm.workplace}
                          onChange={(e) => handleUpdateFamilyMember(fm.id, 'workplace', e.target.value)}
                          placeholder="Ủy ban MTTQ tỉnh Điện Biên / Đã nghỉ hưu..."
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-semibold text-slate-500">Quê quán / Nơi ở hiện nay</label>
                        <input
                          type="text"
                          value={fm.address}
                          onChange={(e) => handleUpdateFamilyMember(fm.id, 'address', e.target.value)}
                          placeholder="TP. Điện Biên Phủ, Tỉnh Điện Biên"
                          className="w-full p-1.5 border rounded bg-slate-50 dark:bg-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-between shrink-0">
            <span className="text-[11px] text-slate-500 italic">
              * Tất cả dữ liệu cập nhật sẽ tự động đồng bộ vào Mẫu 2C-BNV / 2C-TCTW để in ấn.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 font-semibold text-slate-700 bg-slate-200 hover:bg-slate-300 rounded-xl"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-5 py-2 font-bold text-white bg-sky-700 hover:bg-sky-600 rounded-xl shadow flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                Lưu hồ sơ Mẫu 2C
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

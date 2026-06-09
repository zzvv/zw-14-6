import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRecruit } from '../context/RecruitContext'
import { ArrowLeft, Plus, X, AlertTriangle, UserPlus, Merge, Search } from 'lucide-react'
import axios from 'axios'

const API_BASE = '/api'

const genderOptions = [
  { value: '', label: '请选择' },
  { value: '男', label: '男' },
  { value: '女', label: '女' },
]

const educationOptions = [
  { value: '', label: '请选择' },
  { value: '大专', label: '大专' },
  { value: '本科', label: '本科' },
  { value: '硕士', label: '硕士' },
  { value: '博士', label: '博士' },
]

const sourceOptions = [
  { value: '官网投递', label: '官网投递' },
  { value: 'BOSS直聘', label: 'BOSS直聘' },
  { value: '智联招聘', label: '智联招聘' },
  { value: '猎聘', label: '猎聘' },
  { value: '拉勾网', label: '拉勾网' },
  { value: '内推', label: '内推' },
  { value: '猎头', label: '猎头' },
  { value: '人才库激活', label: '人才库激活' },
  { value: '其他', label: '其他' },
]

const availabilityOptions = [
  { value: '', label: '请选择' },
  { value: '随时到岗', label: '随时到岗' },
  { value: '一周内', label: '一周内' },
  { value: '一个月内', label: '一个月内' },
  { value: '需协商', label: '需协商' },
]

const stageBadge = {
  '简历筛选': 'bg-gray-100 text-gray-700',
  '电话初筛': 'bg-blue-100 text-blue-700',
  '一面': 'bg-indigo-100 text-indigo-700',
  '二面': 'bg-purple-100 text-purple-700',
  'HR面': 'bg-pink-100 text-pink-700',
  '录用审批': 'bg-amber-100 text-amber-700',
  '发Offer': 'bg-orange-100 text-orange-700',
  '入职': 'bg-emerald-100 text-emerald-700',
  '已淘汰': 'bg-rose-100 text-rose-700',
}

const flowStatusBadge = {
  '进行中': 'bg-emerald-100 text-emerald-700',
  '已录用': 'bg-indigo-100 text-indigo-700',
  '已淘汰': 'bg-rose-100 text-rose-700',
  '人才库': 'bg-blue-100 text-blue-700',
}

export default function CandidateForm() {
  const navigate = useNavigate()
  const { positions, createCandidate, fetchCandidates } = useRecruit()

  const [form, setForm] = useState({
    candidateNo: '',
    name: '',
    phone: '',
    email: '',
    gender: '',
    age: '',
    currentCompany: '',
    currentPosition: '',
    education: '',
    experienceYears: '',
    expectedSalaryMin: '',
    expectedSalaryMax: '',
    availability: '',
    skills: [],
    source: '官网投递',
    referrer: '',
    resumeUrl: '',
    positionId: '',
    positionName: '',
    tags: [],
  })

  const [skillInput, setSkillInput] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)

  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false)
  const [duplicates, setDuplicates] = useState([])
  const [checkingDuplicate, setCheckingDuplicate] = useState(false)
  const [selectedDuplicateId, setSelectedDuplicateId] = useState(null)
  const [pendingSubmit, setPendingSubmit] = useState(false)

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handlePositionChange = (value) => {
    const position = positions.find((p) => p._id === value || p.id === value)
    setForm((prev) => ({
      ...prev,
      positionId: value,
      positionName: position ? position.name : '',
    }))
  }

  const addItem = (inputValue, setInputValue, field) => {
    const s = inputValue.trim()
    if (!s) return
    if (form[field].includes(s)) return
    setForm((prev) => ({ ...prev, [field]: [...prev[field], s] }))
    setInputValue('')
  }

  const removeItem = (idx, field) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }))
  }

  const checkDuplicate = useCallback(async () => {
    if (!form.name.trim() || !form.phone.trim()) return null
    setCheckingDuplicate(true)
    try {
      const res = await axios.post(`${API_BASE}/candidates/check-duplicate`, {
        name: form.name.trim(),
        phone: form.phone.trim(),
      })
      setCheckingDuplicate(false)
      return res.data
    } catch (err) {
      console.error(err)
      setCheckingDuplicate(false)
      return null
    }
  }, [form.name, form.phone])

  const doCreate = async () => {
    setSaving(true)
    try {
      const payload = {
        ...form,
        age: form.age === '' ? null : Number(form.age),
        experienceYears: form.experienceYears === '' ? 0 : Number(form.experienceYears),
        expectedSalaryMin: form.expectedSalaryMin === '' ? null : Number(form.expectedSalaryMin),
        expectedSalaryMax: form.expectedSalaryMax === '' ? null : Number(form.expectedSalaryMax),
      }
      await createCandidate(payload)
      navigate('/candidates')
    } catch (err) {
      console.error(err)
      alert('保存失败，请检查输入')
    } finally {
      setSaving(false)
    }
  }

  const doMerge = async () => {
    if (!selectedDuplicateId) {
      alert('请选择要合并的记录')
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        age: form.age === '' ? null : Number(form.age),
        experienceYears: form.experienceYears === '' ? 0 : Number(form.experienceYears),
        expectedSalaryMin: form.expectedSalaryMin === '' ? null : Number(form.expectedSalaryMin),
        expectedSalaryMax: form.expectedSalaryMax === '' ? null : Number(form.expectedSalaryMax),
      }
      await axios.post(`${API_BASE}/candidates/merge/${selectedDuplicateId}`, payload)
      await fetchCandidates()
      navigate('/candidates')
    } catch (err) {
      console.error(err)
      alert('合并失败，请重试')
    } finally {
      setSaving(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.positionId) {
      alert('请填写必填项：姓名、手机号、应聘职位')
      return
    }

    setPendingSubmit(true)
    const result = await checkDuplicate()
    if (result && result.hasDuplicate) {
      setDuplicates(result.data)
      setSelectedDuplicateId(result.data[0]._id)
      setDuplicateModalOpen(true)
      setPendingSubmit(false)
    } else {
      setPendingSubmit(false)
      await doCreate()
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    const d = new Date(dateStr)
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getAllSources = (c) => {
    if (c.sources && c.sources.length > 0) {
      return c.sources
    }
    return [{ source: c.source, positionName: c.positionName, addedAt: c.createdAt }]
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">新增候选人</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              候选人编号 <span className="text-red-500">*</span>
            </label>
            <input
              required
              className={inputClass}
              value={form.candidateNo}
              onChange={(e) => handleChange('candidateNo', e.target.value)}
              placeholder="例如：C-2024-001"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              姓名 <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                required
                className={inputClass + ' pr-10'}
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="请输入姓名"
              />
              {checkingDuplicate && (
                <Search className="absolute right-3 top-2.5 h-4 w-4 text-gray-400 animate-spin" />
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              手机号 <span className="text-red-500">*</span>
            </label>
            <input
              required
              className={inputClass}
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="请输入手机号"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">邮箱</label>
            <input
              type="email"
              className={inputClass}
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="请输入邮箱"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">性别</label>
            <select
              className={inputClass}
              value={form.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
            >
              {genderOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">年龄</label>
            <input
              type="number"
              min={0}
              className={inputClass}
              value={form.age}
              onChange={(e) => handleChange('age', e.target.value)}
              placeholder="请输入年龄"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">当前公司</label>
            <input
              className={inputClass}
              value={form.currentCompany}
              onChange={(e) => handleChange('currentCompany', e.target.value)}
              placeholder="请输入当前公司"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">当前职位</label>
            <input
              className={inputClass}
              value={form.currentPosition}
              onChange={(e) => handleChange('currentPosition', e.target.value)}
              placeholder="请输入当前职位"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">学历</label>
            <select
              className={inputClass}
              value={form.education}
              onChange={(e) => handleChange('education', e.target.value)}
            >
              {educationOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">工作年限（年）</label>
            <input
              type="number"
              min={0}
              className={inputClass}
              value={form.experienceYears}
              onChange={(e) => handleChange('experienceYears', e.target.value)}
              placeholder="请输入工作年限"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">期望薪资最低（K）</label>
            <input
              type="number"
              className={inputClass}
              value={form.expectedSalaryMin}
              onChange={(e) => handleChange('expectedSalaryMin', e.target.value)}
              placeholder="例如：15"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">期望薪资最高（K）</label>
            <input
              type="number"
              className={inputClass}
              value={form.expectedSalaryMax}
              onChange={(e) => handleChange('expectedSalaryMax', e.target.value)}
              placeholder="例如：30"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">到岗时间</label>
            <select
              className={inputClass}
              value={form.availability}
              onChange={(e) => handleChange('availability', e.target.value)}
            >
              {availabilityOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              应聘职位 <span className="text-red-500">*</span>
            </label>
            <select
              required
              className={inputClass}
              value={form.positionId}
              onChange={(e) => handlePositionChange(e.target.value)}
            >
              <option value="">请选择职位</option>
              {positions.map((p) => (
                <option key={p._id || p.id} value={p._id || p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">
              来源渠道 <span className="text-red-500">*</span>
            </label>
            <select
              required
              className={inputClass}
              value={form.source}
              onChange={(e) => handleChange('source', e.target.value)}
            >
              {sourceOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">推荐人</label>
            <input
              className={inputClass}
              value={form.referrer}
              onChange={(e) => handleChange('referrer', e.target.value)}
              placeholder="内推或猎头推荐时填写"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-sm font-medium text-gray-700">简历链接</label>
            <input
              className={inputClass}
              value={form.resumeUrl}
              onChange={(e) => handleChange('resumeUrl', e.target.value)}
              placeholder="请输入简历文件链接或在线简历地址"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">技能标签</label>
          <div className="flex items-center gap-2">
            <input
              className={inputClass + ' flex-1'}
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addItem(skillInput, setSkillInput, 'skills')
                }
              }}
              placeholder="输入技能后按回车添加"
            />
            <button
              type="button"
              onClick={() => addItem(skillInput, setSkillInput, 'skills')}
              className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
              <Plus className="h-4 w-4" />
              添加
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {form.skills.map((s, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
              >
                {s}
                <button
                  type="button"
                  onClick={() => removeItem(i, 'skills')}
                  className="rounded-full p-0.5 hover:bg-indigo-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">自定义标签</label>
          <div className="flex items-center gap-2">
            <input
              className={inputClass + ' flex-1'}
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addItem(tagInput, setTagInput, 'tags')
                }
              }}
              placeholder="输入标签后按回车添加"
            />
            <button
              type="button"
              onClick={() => addItem(tagInput, setTagInput, 'tags')}
              className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
              <Plus className="h-4 w-4" />
              添加
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {form.tags.map((s, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700"
              >
                {s}
                <button
                  type="button"
                  onClick={() => removeItem(i, 'tags')}
                  className="rounded-full p-0.5 hover:bg-amber-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={saving || pendingSubmit}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? '保存中...' : pendingSubmit ? '检测中...' : '保存'}
          </button>
        </div>
      </form>

      {duplicateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-xl bg-white shadow-2xl flex flex-col">
            <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-900">发现重复简历</h2>
                <p className="text-sm text-gray-500">
                  系统检测到姓名和手机号与以下候选人记录重复，请选择操作方式
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDuplicateModalOpen(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              <div className="space-y-3">
                {duplicates.map((c) => {
                  const sources = getAllSources(c)
                  const isSelected = selectedDuplicateId === c._id
                  return (
                    <div
                      key={c._id}
                      onClick={() => setSelectedDuplicateId(c._id)}
                      className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-500'
                              : 'border-gray-300 bg-white'
                          }`}
                        >
                          {isSelected && (
                            <svg
                              className="h-3 w-3 text-white"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={3}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="font-semibold text-gray-900">{c.name}</span>
                            <span className="text-gray-500">{c.phone}</span>
                            <span className="text-xs text-gray-400">#{c.candidateNo}</span>
                            {c.currentStage && (
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                  stageBadge[c.currentStage] || 'bg-gray-100 text-gray-700'
                                }`}
                              >
                                {c.currentStage}
                              </span>
                            )}
                            {c.flowStatus && (
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                  flowStatusBadge[c.flowStatus] || 'bg-gray-100 text-gray-700'
                                }`}
                              >
                                {c.flowStatus}
                              </span>
                            )}
                          </div>

                          <div className="text-sm text-gray-600 mb-2">
                            {c.currentCompany || c.currentPosition ? (
                              <span>
                                {c.currentCompany || '-'} / {c.currentPosition || '-'}
                              </span>
                            ) : (
                              <span className="text-gray-400">未填写公司和职位</span>
                            )}
                          </div>

                          <div className="mb-2">
                            <div className="text-xs font-medium text-gray-500 mb-1.5">
                              来源渠道记录（{sources.length} 条）
                            </div>
                            <div className="space-y-1.5">
                              {sources.map((s, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2 text-xs bg-gray-50 rounded-lg px-3 py-1.5"
                                >
                                  <span className="inline-flex rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                                    {s.source}
                                  </span>
                                  {s.positionName && (
                                    <span className="text-gray-600">· {s.positionName}</span>
                                  )}
                                  <span className="text-gray-400 ml-auto">
                                    {formatDate(s.addedAt)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="text-xs text-gray-400">
                            最早录入时间：{formatDate(c.createdAt)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 bg-gray-50">
              <button
                type="button"
                onClick={() => setDuplicateModalOpen(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  setDuplicateModalOpen(false)
                  doCreate()
                }}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg border border-indigo-600 bg-white px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                仍要新建
              </button>
              <button
                type="button"
                onClick={() => {
                  setDuplicateModalOpen(false)
                  doMerge()
                }}
                disabled={saving || !selectedDuplicateId}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <Merge className="h-4 w-4" />
                合并到选中记录
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

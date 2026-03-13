'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { mockParlour, mockStaff } from '@/lib/mock-data';
import { useSessionStore } from '@/store/session-store';
import { formatCurrency } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Table, TableType } from '@/lib/types';
import {
  TableProperties,
  IndianRupee,
  Users,
  Building2,
  ChevronRight,
  Shield,
  User,
  Edit3,
  Trash2,
  Plus,
  Save,
  Check,
} from 'lucide-react';

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const { tables } = useSessionStore();

  const sections = [
    {
      id: 'tables',
      label: 'Table Setup',
      description: `${tables.length} tables configured`,
      icon: TableProperties,
    },
    {
      id: 'rates',
      label: 'Frame Rates',
      description: 'Pricing rules',
      icon: IndianRupee,
    },
    {
      id: 'staff',
      label: 'Staff Management',
      description: 'Manager and Staff profiles',
      icon: Users,
    },
    {
      id: 'org',
      label: 'Organisation',
      description: 'Business details',
      icon: Building2,
    },
  ];

  return (
    <>
      <PageHeader title="Settings" subtitle="Owner access only" />

      <div className="px-4 py-4 space-y-4 pb-20">
        {/* Section Cards */}
        {sections.map((section) => {
          const isOpen = activeSection === section.id;
          const Icon = section.icon;

          return (
            <div
              key={section.id}
              className="rounded-2xl gold-border bg-card overflow-hidden"
            >
              <button
                onClick={() =>
                  setActiveSection(isOpen ? null : section.id)
                }
                className="flex w-full items-center justify-between p-4 active:bg-green-mid/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-mid/20 text-green-light">
                    <Icon size={18} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-ivory-ball">
                      {section.label}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {section.description}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  size={16}
                  className={cn(
                    'text-muted-foreground transition-transform',
                    isOpen && 'rotate-90'
                  )}
                />
              </button>

              {/* Section Content */}
              {isOpen && (
                <div className="border-t border-gold-cushion/10 p-4 animate-in slide-in-from-top-2 duration-300">
                  {section.id === 'tables' && <TablesSection />}
                  {section.id === 'rates' && <RatesSection />}
                  {section.id === 'staff' && <StaffSection />}
                  {section.id === 'org' && <OrgSection />}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

// ----- Sub-sections -----

function TablesSection() {
  const { tables, setTables } = useSessionStore();
  const [addingTable, setAddingTable] = useState(false);
  const [newTableType, setNewTableType] = useState<TableType>('normal');

  const handleAddTable = () => {
    const newNumber = tables.length > 0 ? Math.max(...tables.map(t => t.number)) + 1 : 1;
    const newTable: Table = {
      id: `t${newNumber}`,
      number: newNumber,
      type: newTableType,
      status: 'available',
      parlourId: 'parlour-1'
    };
    setTables([...tables, newTable]);
    setAddingTable(false);
  };

  const removeTable = (id: string) => {
    setTables(tables.filter((t) => t.id !== id));
  };

  const toggleTableType = (id: string) => {
    setTables(tables.map(t => {
      if (t.id === id) {
         // Cycle: normal -> steel -> mini -> normal
         const next: Record<TableType, TableType> = {
            normal: 'steel',
            steel: 'mini',
            mini: 'normal'
         };
         return { ...t, type: next[t.type] };
      }
      return t;
    }));
  };

  return (
    <div className="space-y-3">
      {tables.length === 0 ? (
        <p className="text-sm text-center text-muted-foreground py-4">No tables configured.</p>
      ) : (
        tables.map((table) => (
          <div
            key={table.id}
            className="flex items-center justify-between rounded-xl border border-gold-cushion/20 bg-card p-3 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="heading text-lg text-ivory-ball w-8 text-center">
                T{table.number}
              </span>
              <button
                onClick={() => toggleTableType(table.id)}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors active:scale-95',
                  table.type === 'steel' ? 'bg-gold-cushion/15 text-gold-cushion border border-gold-cushion/30' : 
                  table.type === 'normal' ? 'bg-green-light/15 text-green-light border border-green-light/30' : 
                  'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                )}
              >
                {table.type}
              </button>
            </div>
            {table.status === 'available' ? (
              <button onClick={() => removeTable(table.id)} className="p-2 rounded-lg text-muted-foreground hover:bg-red-ball/10 hover:text-red-ball active:scale-95 transition-all">
                <Trash2 size={16} />
              </button>
            ) : (
              <span className="text-[10px] text-muted-foreground px-2">In Use</span>
            )}
          </div>
        ))
      )}

      {addingTable ? (
        <div className="rounded-xl border border-gold-cushion/30 bg-gold-cushion/5 p-4 space-y-4">
          <p className="text-sm text-ivory-ball font-medium">Add New Table</p>
          <div className="flex gap-2">
            {(['normal', 'steel', 'mini'] as TableType[]).map(type => (
               <button
                 key={type}
                 onClick={() => setNewTableType(type)}
                 className={cn("flex-1 py-2 rounded-lg border text-sm capitalize transition-all", newTableType === type ? "bg-gold-cushion text-black-ball font-bold border-gold-cushion" : "border-gold-cushion/20 text-muted-foreground")}
               >
                 {type}
               </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
               onClick={() => setAddingTable(false)}
               className="flex-1 py-2 text-sm text-muted-foreground border border-gold-cushion/20 rounded-lg active:scale-95"
            >Cancel</button>
            <button
               onClick={handleAddTable}
               className="flex-1 py-2 text-sm bg-green-mid text-ivory-ball font-semibold rounded-lg active:scale-95"
            >Create Table</button>
          </div>
        </div>
      ) : (
        <button 
           onClick={() => setAddingTable(true)}
           className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gold-cushion/40 bg-gold-cushion/5 py-3 text-sm font-medium text-gold-cushion hover:bg-gold-cushion/10 active:scale-[0.98] transition-all"
        >
          <Plus size={16} /> Add Table
        </button>
      )}
    </div>
  );
}

function RatesSection() {
  const { tables, rates, updateRate } = useSessionStore();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const uniqueTypes = Array.from(new Set([
    ...tables.map(t => t.type),
    ...Object.keys(rates)
  ])).filter(Boolean) as string[];

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setIsEditing(false);
    }, 600);
  };

  return (
    <div className="space-y-4">
      {uniqueTypes.map((type) => {
        const typeLabel = type.charAt(0).toUpperCase() + type.slice(1);
        const typeRates = rates[type] || { standard: 60, rummy: 100 };
        
        return (
          <div key={type} className="space-y-2">
            <h4 className="text-[10px] uppercase font-bold text-muted-foreground/80 tracking-widest px-1">{typeLabel} Category</h4>
            
            {/* Standard */}
            <div className="flex items-center justify-between rounded-xl bg-card border border-gold-cushion/10 p-3 shadow-sm">
              <span className="text-sm text-ivory-ball/90">Standard Frame</span>
              <div className="flex items-center gap-2">
                {isEditing ? (
                  <input 
                    type="number"
                    value={typeRates.standard}
                    onChange={(e) => updateRate(type, 'standard', parseInt(e.target.value) || 0)}
                    className="w-16 bg-muted/50 text-gold-cushion font-bold text-right rounded-md px-2 py-1 outline-none heading"
                  />
                ) : (
                  <span className="text-sm font-bold text-gold-cushion heading">
                    {formatCurrency(typeRates.standard)}
                  </span>
                )}
                <span className="text-[10px] text-muted-foreground">/frame</span>
              </div>
            </div>

            {/* Rummy */}
            <div className="flex items-center justify-between rounded-xl bg-card border border-gold-cushion/10 p-3 shadow-sm">
              <span className="text-sm text-ivory-ball/90">Rummy Extra</span>
              <div className="flex items-center gap-2">
                {isEditing ? (
                  <input 
                    type="number"
                    value={typeRates.rummy}
                    onChange={(e) => updateRate(type, 'rummy', parseInt(e.target.value) || 0)}
                    className="w-16 bg-muted/50 text-gold-cushion font-bold text-right rounded-md px-2 py-1 outline-none heading"
                  />
                ) : (
                  <span className="text-sm font-bold text-gold-cushion heading">
                    {formatCurrency(typeRates.rummy)}
                  </span>
                )}
                <span className="text-[10px] text-muted-foreground">/frame</span>
              </div>
            </div>
          </div>
        );
      })}
      
      {!isEditing ? (
         <button onClick={() => setIsEditing(true)} className="w-full mt-2 rounded-xl border border-gold-cushion/30 py-2.5 text-sm font-medium text-gold-cushion/80 hover:bg-gold-cushion/5 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
            <Edit3 size={14} /> Edit Rates
         </button>
      ) : (
         <button onClick={handleSave} className="w-full mt-2 rounded-xl bg-gold-cushion py-2.5 text-sm font-semibold text-black-ball shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2">
            {saving ? <span className="animate-pulse">Saving...</span> : <><Check size={16} /> Save Changes</>}
         </button>
      )}

      <p className="text-[10px] text-muted-foreground/60 text-center pt-1">
        Changes apply to newly started sessions only.
      </p>
    </div>
  );
}

function StaffSection() {
  const [staffList, setStaffList] = useState(mockStaff);
  const [isAdding, setIsAdding] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: '', role: 'staff', pin: '' });

  const handleAdd = () => {
    if (!newStaff.name.trim()) return;
    setStaffList([...staffList, {
      id: `staff-${Date.now()}`,
      name: newStaff.name,
      role: newStaff.role as 'owner' | 'manager' | 'staff',
      pinHash: newStaff.pin || '1234',
      phone: '',
      parlourId: 'parlour-1'
    }]);
    setIsAdding(false);
    setNewStaff({ name: '', role: 'staff', pin: '' });
  };

  const removeStaff = (id: string) => {
    setStaffList(staffList.filter(s => s.id !== id));
  };

  return (
    <div className="space-y-3">
      {staffList.map((staff) => (
        <div
          key={staff.id}
          className="flex items-center justify-between rounded-xl bg-card border border-gold-cushion/10 p-3 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full',
                staff.role === 'owner' ? 'bg-gold-cushion/20' : 
                staff.role === 'manager' ? 'bg-blue-500/20' : 'bg-green-mid/20'
              )}
            >
              {staff.role === 'owner' ? (
                <Shield size={14} className="text-gold-cushion" />
              ) : (
                <User size={14} className={staff.role === 'manager' ? 'text-blue-400' : 'text-green-light'} />
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-ivory-ball">
                {staff.name}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                {staff.role}
              </p>
            </div>
          </div>
          {staff.role !== 'owner' && (
            <button onClick={() => removeStaff(staff.id)} className="p-2 text-muted-foreground hover:bg-red-ball/10 hover:text-red-ball rounded-lg active:scale-95 transition-all">
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ))}

      {isAdding ? (
         <div className="rounded-xl border border-gold-cushion/30 bg-card p-4 space-y-3 shadow-sm">
            <h4 className="text-sm font-medium text-ivory-ball truncate">Register New Staff</h4>
            
            <input 
               placeholder="Full Name"
               value={newStaff.name}
               onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
               className="w-full bg-muted/30 border border-gold-cushion/10 text-sm rounded-lg px-3 py-2 text-ivory-ball placeholder:text-muted-foreground focus:outline-none focus:border-gold-cushion/50 transition-colors"
            />
            
            <div className="flex gap-2">
               <select 
                  value={newStaff.role}
                  onChange={(e) => setNewStaff({...newStaff, role: e.target.value})}
                  className="flex-1 bg-muted/30 border border-gold-cushion/10 text-sm rounded-lg px-3 py-2 text-ivory-ball focus:outline-none focus:border-gold-cushion/50 transition-colors appearance-none"
               >
                  <option value="staff">Staff</option>
                  <option value="manager">Manager</option>
                  <option value="owner">Owner (Admin)</option>
               </select>

               <input 
                  placeholder="Login PIN"
                  type="number"
                  value={newStaff.pin}
                  onChange={(e) => setNewStaff({...newStaff, pin: e.target.value})}
                  className="w-24 bg-muted/30 border border-gold-cushion/10 text-sm rounded-lg px-3 py-2 text-ivory-ball text-center placeholder:text-muted-foreground focus:outline-none focus:border-gold-cushion/50 transition-colors"
               />
            </div>

            <div className="flex gap-2 pt-1">
               <button onClick={() => setIsAdding(false)} className="flex-1 py-2 text-sm text-muted-foreground border border-gold-cushion/20 rounded-lg active:scale-95 transition-all">Cancel</button>
               <button onClick={handleAdd} className="flex-1 py-2 text-sm bg-gold-cushion text-black-ball font-bold rounded-lg shadow-sm active:scale-95 transition-all">Add Server</button>
            </div>
         </div>
      ) : (
         <button onClick={() => setIsAdding(true)} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gold-cushion/30 bg-gold-cushion/5 py-3 text-sm font-medium text-gold-cushion hover:bg-gold-cushion/10 active:scale-[0.98] transition-all">
            <Plus size={16} /> Register Staff
         </button>
      )}
    </div>
  );
}

function OrgSection() {
  const [org, setOrg] = useState({
     name: mockParlour.name,
     id: 'ROYAL-001',
     address: '14, SG Highway, Ahmedabad, Gujarat',
     phone: '+91 9876543210',
     gstin: '24AAAAA0000A1Z5'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setIsEditing(false);
    }, 800);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3">
         <div className="space-y-1">
           <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-1">Parlour Name</label>
           {isEditing ? (
              <input value={org.name} onChange={e => setOrg({...org, name: e.target.value})} className="w-full bg-card border border-gold-cushion/30 text-sm rounded-xl px-3 py-2.5 text-ivory-ball font-medium focus:outline-none focus:border-gold-cushion" />
           ) : (
              <div className="w-full bg-card/50 border border-gold-cushion/5 text-sm rounded-xl px-3 py-2.5 text-ivory-ball font-medium">{org.name}</div>
           )}
         </div>

         <div className="space-y-1">
           <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-1">Complete Address</label>
           {isEditing ? (
              <textarea value={org.address} onChange={e => setOrg({...org, address: e.target.value})} rows={2} className="w-full bg-card border border-gold-cushion/30 text-sm rounded-xl px-3 py-2.5 text-ivory-ball focus:outline-none focus:border-gold-cushion resize-none" />
           ) : (
              <div className="w-full bg-card/50 border border-gold-cushion/5 text-sm rounded-xl px-3 py-2.5 text-ivory-ball text-muted-foreground">{org.address}</div>
           )}
         </div>

         <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-1">Phone Number</label>
              {isEditing ? (
                 <input value={org.phone} onChange={e => setOrg({...org, phone: e.target.value})} className="w-full bg-card border border-gold-cushion/30 text-sm rounded-xl px-3 py-2.5 text-ivory-ball focus:outline-none focus:border-gold-cushion" />
              ) : (
                 <div className="w-full bg-card/50 border border-gold-cushion/5 text-sm rounded-xl px-3 py-2.5 text-ivory-ball">{org.phone}</div>
              )}
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground px-1">GSTIN</label>
              {isEditing ? (
                 <input value={org.gstin} onChange={e => setOrg({...org, gstin: e.target.value})} className="w-full bg-card border border-gold-cushion/30 text-sm rounded-xl px-3 py-2.5 text-ivory-ball font-mono focus:outline-none focus:border-gold-cushion uppercase" />
              ) : (
                 <div className="w-full bg-card/50 border border-gold-cushion/5 text-[13px] rounded-xl px-3 py-2.5 text-ivory-ball font-mono">{org.gstin}</div>
              )}
            </div>
         </div>
      </div>

      <div className="pt-2 border-t border-gold-cushion/10">
         {!isEditing ? (
            <button onClick={() => setIsEditing(true)} className="w-full rounded-xl border border-gold-cushion/30 py-2.5 text-sm font-medium text-gold-cushion/80 hover:bg-gold-cushion/5 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
               <Edit3 size={14} /> Update Details
            </button>
         ) : (
            <button onClick={handleSave} className="w-full rounded-xl bg-gold-cushion py-2.5 text-sm font-semibold text-black-ball shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2">
               {saving ? <span className="animate-pulse">Saving...</span> : <><Save size={16} /> Save Information</>}
            </button>
         )}
      </div>
    </div>
  );
}

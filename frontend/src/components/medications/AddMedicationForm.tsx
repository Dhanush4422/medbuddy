'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { addMedicationSchema, type AddMedicationFormValues } from '@/lib/schemas';
import { addMedication } from '@/store/slices/medicationsSlice';
import { useAppDispatch } from '@/hooks/redux';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';

const frequencyOptions = [
  { value: 'daily', label: 'Once daily' },
  { value: 'twice_daily', label: 'Twice daily' },
  { value: 'weekly', label: 'Weekly' },
];

interface AddMedicationFormProps {
  onSuccess: () => void;
}

export default function AddMedicationForm({ onSuccess }: AddMedicationFormProps) {
  const dispatch = useAppDispatch();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddMedicationFormValues>({
    resolver: zodResolver(addMedicationSchema),
    defaultValues: {
      frequency: 'daily',
      time_of_day: '09:00',
    },
  });

  const onSubmit = async (values: AddMedicationFormValues) => {
    const result = await dispatch(addMedication(values));
    if (addMedication.fulfilled.match(result)) {
      toast.success(`${values.name} added to your list`);
      reset();
      onSuccess();
    } else {
      toast.error(result.payload as string ?? 'Failed to add medication');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
        label="Medication name"
        placeholder="e.g., Metformin, Lisinopril"
        error={errors.name?.message}
        autoFocus
        {...register('name')}
      />
      <Input
        label="Dosage"
        placeholder="e.g., 500mg, 10ml"
        error={errors.dosage?.message}
        {...register('dosage')}
      />
      <Select
        label="Frequency"
        options={frequencyOptions}
        error={errors.frequency?.message}
        {...register('frequency')}
      />
      <Input
        label="Time of day"
        type="time"
        error={errors.time_of_day?.message}
        hint="Primary dose time"
        {...register('time_of_day')}
      />

      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          className="flex-1"
          isLoading={isSubmitting}
        >
          Add Medication
        </Button>
      </div>
    </form>
  );
}

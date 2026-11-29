<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DiningTableRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $table = $this->route('table');

        return [
            'label' => ['required', 'string', 'max:80', 'unique:dining_tables,label'.($table ? ','.$table->id : '')],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}

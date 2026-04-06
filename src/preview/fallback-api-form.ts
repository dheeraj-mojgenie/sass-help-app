
// export const FALLBACK_API_FORM = {
//   "status": "success",
//   "data": {
//     "type": "forms",
//     "form_id": "019d536c-97d9-7010-b013-14ba25f72060",
//     "event_id": "019d536c-4213-73e7-a44a-30f7346142c7",
//     "title": "Vernon Snyder",
//     "description": "Vel voluptatibus ull",
//     "page_mode": "multiple",
//     "creator_name": "Dheeraj",
//     "version_id": "019d536c-97dc-706f-8539-da7e66eeb9c5",
//     "pages": [
//       {
//         "id": "019d536c-cdf4-708e-be3d-4bc24074ff7d",
//         "order": 1,
//         "title": "Page 1",
//         "column_count": 1,
//         "page_layout": [
//           {
//             "row_index": 0,
//             "column_count": 2
//           },
//           {
//             "row_index": 1,
//             "column_count": 2
//           },
//           {
//             "row_index": 2,
//             "column_count": 2
//           },
//           {
//             "row_index": 3,
//             "column_count": 2
//           }
//         ],
//         "conditions": [],
//         "actions": [
//           {
//             "action": "submit",
//             "label": "Submit",
//             "position": "right",
//             "order": 1
//           }
//         ],
//         "fields": [
//           {
//             "id": "019d624c-57f3-70d4-abf5-bfc0181aa756",
//             "type": "select",
//             "label": "select",
//             "name": "select",
//             "position": {
//               "row_index": 0,
//               "column_index": 0
//             },
//             "parent_id": null,
//             "conditions": [],
//             "properties": {
//               "placeholder": "Ab dolore ut minus q",
//               "description": "Molestiae do in ab e",
//               "options": [
//                 {
//                   "label": "yes",
//                   "value": true
//                 },
//                 {
//                   "label": "no",
//                   "value": false
//                 }
//               ],
//               "defaultValue": true
//             },
//             "validation_rules": {
//               "required": false,
//               "type": "string",
//               "regex": null,
//               "options": {
//                 "in": [
//                   "true",
//                   "false"
//                 ]
//               }
//             }
//           },
//           {
//             "id": "019d624c-57f6-72c1-86d0-798a32d3139d",
//             "type": "text",
//             "label": "input",
//             "name": "input",
//             "position": {
//               "row_index": 0,
//               "column_index": 1
//             },
//             "parent_id": null,
//             "conditions": {
//               "action": "show",
//               "logic": "and",
//               "rules": [
//                 {
//                   "field": "select",
//                   "operator": "equals",
//                   "value": "yes"
//                 }
//               ]
//             },
//             "properties": {
//               "placeholder": null,
//               "description": null
//             },
//             "validation_rules": {
//               "required": false,
//               "type": "string",
//               "regex": null
//             }
//           },
//           {
//             "id": "019d624c-57f7-72f7-b34c-b80a50d3ca9e",
//             "type": "radio",
//             "label": "Radio button",
//             "name": "radio_button",
//             "position": {
//               "row_index": 1,
//               "column_index": 0
//             },
//             "parent_id": null,
//             "conditions": {
//               "action": "show",
//               "logic": "and",
//               "rules": [
//                 {
//                   "field": null,
//                   "operator": "equals",
//                   "value": null
//                 }
//               ]
//             },
//             "properties": {
//               "placeholder": null,
//               "description": null,
//               "options": [
//                 {
//                   "label": "yes",
//                   "value": true
//                 },
//                 {
//                   "label": "no",
//                   "value": false
//                 }
//               ],
//               "defaultValue": true
//             },
//             "validation_rules": {
//               "required": false,
//               "type": "string",
//               "regex": null,
//               "options": {
//                 "in": [
//                   "true",
//                   "false"
//                 ]
//               }
//             }
//           },
//           {
//             "id": "019d624c-57f9-71ce-a50e-ccb84d6e7f3a",
//             "type": "text",
//             "label": "Full Name",
//             "name": "full_name",
//             "position": {
//               "row_index": 1,
//               "column_index": 1
//             },
//             "parent_id": null,
//             "conditions": [],
//             "properties": {
//               "placeholder": "Enter full name",
//               "description": null
//             },
//             "validation_rules": {
//               "required": true,
//               "type": "string",
//               "regex": null,
//               "options": {
//                 "min": 1
//               }
//             }
//           },
//           {
//             "id": "019d624c-57fb-7399-843d-78ba4270ad82",
//             "type": "checkbox",
//             "label": "checkbox",
//             "name": "checkbox",
//             "position": {
//               "row_index": 2,
//               "column_index": 0
//             },
//             "parent_id": null,
//             "conditions": [],
//             "properties": {
//               "placeholder": null,
//               "description": null,
//               "options": [
//                 {
//                   "label": "yes",
//                   "value": true
//                 },
//                 {
//                   "label": "no",
//                   "value": false
//                 }
//               ],
//               "defaultValue": true
//             },
//             "validation_rules": {
//               "required": false,
//               "type": "boolean",
//               "regex": null
//             }
//           },
//           {
//             "id": "019d624c-57fc-721d-bcb6-4f863367e266",
//             "type": "text",
//             "label": "check input",
//             "name": "check_input",
//             "position": {
//               "row_index": 2,
//               "column_index": 1
//             },
//             "parent_id": null,
//             "conditions": {
//               "action": "read_only",
//               "logic": "and",
//               "rules": [
//                 {
//                   "field": "checkbox",
//                   "operator": "true"
//                 }
//               ]
//             },
//             "properties": {
//               "placeholder": null,
//               "description": null
//             },
//             "validation_rules": {
//               "required": true,
//               "type": "string",
//               "regex": null,
//               "options": {
//                 "min": 1
//               }
//             }
//           },
//           {
//             "id": "019d624c-57fe-72fe-be21-1334050f0d89",
//             "type": "file",
//             "label": "updload",
//             "name": "updload",
//             "position": {
//               "row_index": 3,
//               "column_index": 0
//             },
//             "parent_id": null,
//             "conditions": [],
//             "properties": {
//               "placeholder": null,
//               "description": null
//             },
//             "validation_rules": {
//               "required": false,
//               "type": "file",
//               "regex": null
//             }
//           }
//         ]
//       }
//     ]
//   }
// };
